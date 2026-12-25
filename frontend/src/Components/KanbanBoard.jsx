import React, { useState } from "react";
import Modal from "react-bootstrap/Modal";
import "../Pages/AdminLayout/AdminForms.css";
import DragIcon from "@mui/icons-material/DragIndicator";
import KanbanColumn from "./KanbanColumn";

// `next` is the one-click move offered on each ticket in the column
const COLUMNS = [
  {
    status: "Open",
    title: "Open",
    hint: "New, nobody is on it yet",
    tone: "open",
    next: { status: "In-progress", label: "Start" },
  },
  {
    status: "In-progress",
    title: "In progress",
    hint: "Being worked on",
    tone: "progress",
    next: { status: "Closed", label: "Resolve" },
  },
  {
    status: "Closed",
    title: "Closed",
    hint: "Resolved",
    tone: "closed",
    next: { status: "Open", label: "Reopen" },
  },
];

const titleOf = (status) => COLUMNS.find((c) => c.status === status)?.title;

const askedBy = (student) =>
  student?.name
    ? `${[student.name.firstName, student.name.lastName].filter(Boolean).join(" ")}${
        student.collegeRegistrationNumber ? ` (${student.collegeRegistrationNumber})` : ""
      }`
    : "";

// The reply box inside the question pop-up
function ReplyForm({ query, onReply }) {
  const [text, setText] = useState(query.reply || "");
  const [state, setState] = useState(""); // "" | saving | saved | failed
  const changed = text.trim() !== (query.reply || "");

  const save = async (event) => {
    event.preventDefault();
    setState("saving");
    try {
      await onReply(query, text.trim());
      setState("saved");
    } catch (err) {
      setState(err.response?.status === 401 ? "expired" : "failed");
    }
  };

  return (
    <form className="query-reply-form" onSubmit={save}>
      <label htmlFor="query-reply">Reply to the student</label>
      <textarea
        id="query-reply"
        rows={4}
        value={text}
        onChange={({ target }) => {
          setText(target.value);
          setState("");
        }}
        placeholder="The student sees this under their question on their dashboard."
      />
      <div className="query-reply-actions">
        <span role="status">
          {state === "saved" && "Reply saved. The student can see it now."}
          {state === "failed" && <span className="form-error">Could not save the reply. Try again.</span>}
          {state === "expired" && (
            <span className="form-error">Your session has expired. Log out and sign in again.</span>
          )}
        </span>
        <button type="submit" className="btn-main" disabled={!changed || state === "saving"}>
          {state === "saving" ? "Saving…" : query.reply ? "Update reply" : "Send reply"}
        </button>
      </div>
    </form>
  );
}

export default function KanbanBoard({ queries, onMove, onReply, onDragChange, moveFailed }) {
  const [draggedId, setDraggedId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [lastMove, setLastMove] = useState(null);

  const openQuery = queries.find((q) => q._id === openId);
  const draggedStatus = queries.find((q) => q._id === draggedId)?.progressStatus;

  const move = (query, status) => {
    if (query.progressStatus === status) return;
    setLastMove({ id: query._id, title: query.title, from: query.progressStatus, to: status });
    onMove(query, status);
  };
  const undo = () => {
    const query = queries.find((q) => q._id === lastMove.id);
    setLastMove(null);
    if (query) onMove(query, lastMove.from);
  };

  const startDrag = (id) => {
    setDraggedId(id);
    onDragChange(true);
  };
  const endDrag = () => {
    setDraggedId(null);
    onDragChange(false);
  };
  const dropOn = (status) => {
    const query = queries.find((q) => q._id === draggedId);
    endDrag();
    if (query) move(query, status);
  };

  return (
    <>
      <div className="board-help">
        <p>
          <DragIcon fontSize="small" aria-hidden="true" />
          Drag a ticket to another column, or use its button, to change its status. Click it to read the full query.
        </p>
        <p className="board-moved" role="status">
          {lastMove && !moveFailed && (
            <>
              <span>
                “{lastMove.title}” moved to {titleOf(lastMove.to)}
              </span>
              <button type="button" onClick={undo}>
                Undo
              </button>
            </>
          )}
        </p>
      </div>

      <div className="board">
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.status}
            column={column}
            queries={queries.filter((q) => q.progressStatus === column.status)}
            draggedId={draggedId}
            canDrop={Boolean(draggedStatus) && draggedStatus !== column.status}
            onDragStart={startDrag}
            onDragEnd={endDrag}
            onDrop={() => dropOn(column.status)}
            onOpen={setOpenId}
            onMove={move}
          />
        ))}
      </div>

      <Modal
        show={Boolean(openQuery)}
        onHide={() => setOpenId(null)}
        centered
        className="adm-dialog"
      >
        {openQuery && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{openQuery.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {askedBy(openQuery.student) && (
                <p className="query-asker">Asked by {askedBy(openQuery.student)}</p>
              )}
              <p className="query-text">{openQuery.description}</p>
              <fieldset className="query-status">
                <legend>Status</legend>
                {COLUMNS.map(({ status, title }) => (
                  <label key={status}>
                    <input
                      type="radio"
                      name="query-status"
                      checked={openQuery.progressStatus === status}
                      onChange={() => move(openQuery, status)}
                    />
                    {title}
                  </label>
                ))}
              </fieldset>
              {onReply && <ReplyForm key={openQuery._id} query={openQuery} onReply={onReply} />}
            </Modal.Body>
          </>
        )}
      </Modal>
    </>
  );
}

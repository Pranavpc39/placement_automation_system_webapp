import React, { useCallback, useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import useApi from "../utils/useApi";
import { formatDate } from "../utils/student";
import FormField from "./FormField";

const STATUS_STYLES = { Open: "open", "In-progress": "pending", Closed: "placed" };

function QueryDialog({ studentId, onClose, onSent }) {
  const api = useApi();
  const [query, setQuery] = useState({ title: "", description: "" });
  const [errors, setErrors] = useState({});
  const [sendError, setSendError] = useState("");
  const [sending, setSending] = useState(false);

  const change = ({ target }) => {
    setQuery((prev) => ({ ...prev, [target.name]: target.value }));
    setErrors((prev) => ({ ...prev, [target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!query.title.trim()) found.title = "Enter a title.";
    if (!query.description.trim()) found.description = "Describe your question.";
    setErrors(found);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSending(true);
    setSendError("");
    try {
      await api.post("/api/studentQuery", { ...query, studentId });
      onSent();
    } catch (err) {
      setSendError(
        err.response?.status === 401
          ? "Your session has expired. Log out and sign in again."
          : "Could not send your question. Check your connection and try again."
      );
      setSending(false);
    }
  };

  return (
    <Modal show onHide={() => !sending && onClose()} centered className="adm-dialog theme-student">
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>Ask a question</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-grid">
            <FormField name="title" label="Title" error={errors.title} wide>
              <input type="text" value={query.title} onChange={change} autoFocus />
            </FormField>
            <FormField
              name="description"
              label="Your question"
              hint="The placement team will see this."
              error={errors.description}
              wide
            >
              <textarea rows={5} value={query.description} onChange={change} />
            </FormField>
          </div>
          {sendError && (
            <p className="form-alert mt-3 mb-0" role="alert">
              {sendError}
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn-plain" onClick={onClose} disabled={sending}>
            Cancel
          </button>
          <button type="submit" className="btn-main" disabled={sending}>
            {sending ? "Sending…" : "Send question"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function StudentQueries({ studentId }) {
  const api = useApi();
  const [queries, setQueries] = useState(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await api.get("/api/studentQuery", { params: { studentId } });
      setQueries(data);
    } catch (err) {
      setFailed(true);
    }
  }, [api, studentId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="form-card">
      <div className="card-title">
        <h2>My questions</h2>
        <button type="button" className="btn-plain" onClick={() => setAsking(true)}>
          Ask a question
        </button>
      </div>

      {failed && (
        <p className="form-alert" role="alert">
          Could not load your questions.{" "}
          <button type="button" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {!queries && !failed && <p className="record-empty">Loading…</p>}
      {queries?.length === 0 && (
        <p className="record-empty">
          You have not asked anything yet. Questions to the placement team and their progress show
          here.
        </p>
      )}
      {queries?.length > 0 && (
        <ul className="query-list">
          {queries.map(({ _id, title, description, progressStatus, reply, createdAt }) => (
            <li key={_id}>
              <div>
                <strong>{title}</strong>
                <span className={`status-pill is-${STATUS_STYLES[progressStatus] || "open"}`}>
                  {progressStatus === "In-progress" ? "In progress" : progressStatus}
                </span>
              </div>
              <p>{description}</p>
              {reply && (
                <p className="query-reply">
                  <strong>Reply</strong>
                  {reply}
                </p>
              )}
              <small>Asked on {formatDate(createdAt)}</small>
            </li>
          ))}
        </ul>
      )}

      {asking && (
        <QueryDialog
          studentId={studentId}
          onClose={() => setAsking(false)}
          onSent={() => {
            setAsking(false);
            load();
          }}
        />
      )}
    </section>
  );
}

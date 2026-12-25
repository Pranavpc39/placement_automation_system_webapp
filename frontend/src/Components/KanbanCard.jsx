import React from "react";
import moment from "moment";
import DragIcon from "@mui/icons-material/DragIndicator";

export default function KanbanCard({
  query,
  next,
  isDragged,
  onDragStart,
  onDragEnd,
  onOpen,
  onMove,
}) {
  return (
    <article
      draggable
      className={"query-card" + (isDragged ? " is-dragged" : "")}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", query.title);
        onDragStart(query._id);
      }}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(query._id)}
    >
      <DragIcon className="query-grip" fontSize="small" aria-hidden="true" />
      <div className="query-body">
        {/* The button makes the ticket reachable by keyboard */}
        <button type="button" className="query-title">
          {query.title}
        </button>
        <p>{query.description}</p>
        <footer>
          {query.createdAt && (
            <time dateTime={query.createdAt}>{moment(query.createdAt).fromNow()}</time>
          )}
          <button
            type="button"
            className="query-next"
            aria-label={`${next.label}: ${query.title}`}
            onClick={(event) => {
              event.stopPropagation();
              onMove(query, next.status);
            }}
          >
            {next.label}
          </button>
        </footer>
      </div>
    </article>
  );
}

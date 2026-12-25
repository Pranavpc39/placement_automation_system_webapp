import React, { useState } from "react";
import KanbanCard from "./KanbanCard";

export default function KanbanColumn({
  column,
  queries,
  draggedId,
  canDrop,
  onDragStart,
  onDragEnd,
  onDrop,
  onOpen,
  onMove,
}) {
  const [isOver, setIsOver] = useState(false);

  // The whole column accepts drops, so an empty column works too.
  // Both dragenter and dragover must be accepted, or a quick drop is refused.
  const acceptDrag = (event) => {
    if (!canDrop) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setIsOver(true);
  };
  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOver(false);
  };
  const handleDrop = (event) => {
    event.preventDefault();
    setIsOver(false);
    onDrop();
  };

  const className = [
    "board-column",
    `tone-${column.tone}`,
    canDrop && "can-drop",
    canDrop && isOver && "is-over",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={className}
      onDragEnter={acceptDrag}
      onDragOver={acceptDrag}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <header>
        <h3>{column.title}</h3>
        <span className="board-count">{queries.length}</span>
        <p>{column.hint}</p>
      </header>
      <div className="board-cards">
        {canDrop && <div className="board-drop">Drop here to move to {column.title}</div>}
        {queries.map((query) => (
          <KanbanCard
            key={query._id}
            query={query}
            next={column.next}
            isDragged={query._id === draggedId}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onOpen={onOpen}
            onMove={onMove}
          />
        ))}
        {queries.length === 0 && !canDrop && (
          <p className="board-empty">No tickets here. Drag one in from another column.</p>
        )}
      </div>
    </div>
  );
}

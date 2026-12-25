import React from "react";
import { useSelector } from "react-redux";
import GuestsApprovalGrid from "../../Components/Grid/GuestsApprovalGrid";
import KanbanBoard from "../../Components/KanbanBoard";
import useDashboardData from "./useDashboardData";
import "./Dashboard.css";

const countBy = (queries, status) =>
  queries?.filter((q) => q.progressStatus === status).length;

const LoadError = ({ message, onRetry }) => (
  <div className="dash-error" role="alert">
    <span>{message}</span>
    <button type="button" className="dash-btn" onClick={onRetry}>
      Try again
    </button>
  </div>
);

export default function ProfileAdmin() {
  const { token } = useSelector((state) => state.userLogin.user);
  const data = useDashboardData(token);
  const { queries, guests } = data;

  const summary = [
    { label: "Guests to review", value: guests?.filter((g) => !g.reverted).length, tone: "lead" },
    { label: "Open tickets", value: countBy(queries, "Open"), tone: "open" },
    { label: "In progress", value: countBy(queries, "In-progress"), tone: "progress" },
    { label: "Closed", value: countBy(queries, "Closed"), tone: "closed" },
  ];

  return (
    <div className="dash">
      <h1>Dashboard</h1>

      <dl className="dash-summary">
        {summary.map(({ label, value, tone }) => (
          <div key={label} className={`tone-${tone}`}>
            <dt>{label}</dt>
            <dd>{value ?? "–"}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="queries-title">
        <h2 id="queries-title">Student query tickets</h2>
        {data.queriesError && (
          <LoadError message={data.queriesError} onRetry={data.loadQueries} />
        )}
        {data.moveError && (
          <div className="dash-error" role="alert">{data.moveError}</div>
        )}
        {queries ? (
          <KanbanBoard
            queries={queries}
            onMove={data.moveQuery}
            onReply={data.replyQuery}
            onDragChange={data.setDragging}
            moveFailed={Boolean(data.moveError)}
          />
        ) : (
          !data.queriesError && <div className="dash-placeholder">Loading queries…</div>
        )}
      </section>

      <section aria-labelledby="guests-title">
        <h2 id="guests-title">Guest approval</h2>
        {data.guestsError && (
          <LoadError message={data.guestsError} onRetry={data.loadGuests} />
        )}
        {guests ? (
          <GuestsApprovalGrid guests={guests} />
        ) : (
          !data.guestsError && <div className="dash-placeholder">Loading guests…</div>
        )}
      </section>
    </div>
  );
}

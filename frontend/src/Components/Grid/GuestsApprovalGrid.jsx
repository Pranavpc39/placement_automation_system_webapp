import React, { useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "./AdminTable.css";
import { NameCellRenderer } from "./cellRenderers";

const StatusCell = ({ value }) => (
  <span className={`status-pill is-${value.toLowerCase()}`}>{value}</span>
);

const COLUMNS = [
  {
    headerName: "Name",
    minWidth: 160,
    cellRenderer: NameCellRenderer,
    valueGetter: ({ data }) =>
      `${data.name?.firstName || ""} ${data.name?.lastName || ""}`.trim() ||
      "(profile not filled)",
  },
  { headerName: "Email", field: "email", minWidth: 200 },
  { headerName: "Branch", field: "branch", maxWidth: 120, minWidth: 100 },
  { headerName: "Registration no.", field: "collegeRegistrationNumber", minWidth: 150 },
  { headerName: "Mobile", field: "mobileNumber", minWidth: 130 },
  {
    headerName: "Status",
    minWidth: 120,
    maxWidth: 140,
    cellRenderer: StatusCell,
    valueGetter: ({ data }) => (data.reverted ? "Reverted" : "Pending"),
  },
];
const FEEDBACK_COLUMN = {
  headerName: "Feedback sent",
  field: "feedback",
  tooltipField: "feedback",
  minWidth: 200,
};

const DEFAULT_COLUMN = { flex: 1, sortable: true, resizable: true, suppressMenu: true };

const getRowId = ({ data }) => data._id;

const FILTERS = [
  { key: "pending", label: "Pending", test: (g) => !g.reverted },
  { key: "reverted", label: "Reverted", test: (g) => g.reverted },
  { key: "all", label: "All", test: () => true },
];

export default function GuestsApprovalGrid({ guests }) {
  const [filterKey, setFilterKey] = useState("pending");
  const [search, setSearch] = useState("");

  const rows = useMemo(
    () => guests.filter(FILTERS.find((f) => f.key === filterKey).test),
    [guests, filterKey]
  );
  const columns = useMemo(
    () => (filterKey === "pending" ? COLUMNS : [...COLUMNS, FEEDBACK_COLUMN]),
    [filterKey]
  );

  return (
    <div className="table-card">
      <div className="table-toolbar">
        <div className="table-filters" role="group" aria-label="Filter guests by status">
          {FILTERS.map(({ key, label, test }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filterKey === key}
              onClick={() => setFilterKey(key)}
            >
              {label} <span>{guests.filter(test).length}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email, branch…"
          aria-label="Search guests"
        />
      </div>
      <div className="ag-theme-alpine table-grid">
        <AgGridReact
          rowData={rows}
          columnDefs={columns}
          defaultColDef={DEFAULT_COLUMN}
          getRowId={getRowId}
          quickFilterText={search}
          domLayout="autoHeight"
          pagination
          paginationPageSize={10}
          rowHeight={48}
          headerHeight={44}
          suppressCellFocus
          overlayNoRowsTemplate="<span>No guests to show.</span>"
        />
      </div>
    </div>
  );
}

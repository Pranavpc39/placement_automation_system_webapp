import React, { useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { Link } from "react-router-dom";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { placementText, studentName } from "../../utils/student";
import useApi from "../../utils/useApi";
import { openResume } from "../../utils/openResume";
import "./AdminTable.css";

const ResumeCell = ({ value, data }) => {
  const api = useApi();
  return value ? (
    <button type="button" className="table-link" onClick={() => openResume(api, data._id)}>
      Open
    </button>
  ) : (
    "None"
  );
};

const StatusCell = ({ value, data }) => (
  <span className={`status-pill is-${data.isPlaced ? "placed" : "pending"}`} title={value}>
    {value}
  </span>
);

const NAME_COLUMN = {
  headerName: "Name",
  minWidth: 190,
  checkboxSelection: true,
  headerCheckboxSelection: true,
  headerCheckboxSelectionFilteredOnly: true,
  valueGetter: ({ data }) => studentName(data),
};
const CONTACT_COLUMNS = [
  { headerName: "Email", field: "email", minWidth: 200 },
  { headerName: "Mobile", field: "mobileNumber", minWidth: 125 },
  { headerName: "Registration no.", field: "collegeRegistrationNumber", minWidth: 140 },
];

export const PLACED_COLUMNS = [NAME_COLUMN, ...CONTACT_COLUMNS];
export const APPLICANT_COLUMNS = [
  NAME_COLUMN,
  ...CONTACT_COLUMNS,
  { headerName: "Branch", field: "academicDetails.branch", minWidth: 90 },
  { headerName: "CGPA", field: "academicDetails.cgpa", minWidth: 80 },
  { headerName: "10th %", field: "academicDetails.tenthPercentage", minWidth: 85 },
  { headerName: "12th %", field: "academicDetails.twelthPercentage", minWidth: 85 },
  { headerName: "Resume", field: "resume", minWidth: 90, cellRenderer: ResumeCell },
  {
    headerName: "Status",
    minWidth: 160,
    cellRenderer: StatusCell,
    valueGetter: ({ data }) => placementText(data) || "Applied",
  },
];

const NameLink = ({ value, data }) => <Link to={`/admin/studentdetails/${data._id}`}>{value}</Link>;
export const STUDENT_COLUMNS = [
  {
    headerName: "Name",
    minWidth: 170,
    cellRenderer: NameLink,
    valueGetter: ({ data }) => studentName(data),
  },
  ...CONTACT_COLUMNS,
  { headerName: "Year", field: "currentYear", minWidth: 75, maxWidth: 90 },
  { headerName: "Resume", field: "resume", minWidth: 90, maxWidth: 110, cellRenderer: ResumeCell },
  {
    headerName: "Status",
    minWidth: 170,
    cellRenderer: StatusCell,
    valueGetter: ({ data }) => placementText(data) || "Not placed",
  },
];

const DEFAULT_COLUMN = { flex: 1, sortable: true, resizable: true, suppressMenu: true };
const getRowId = ({ data }) => data._id;

// Searchable list of students.
// filters: optional buttons shown on the left; the table then stays when empty
// action: optional, for the ticked students:
// { label, question, confirmLabel, danger, run(ids) }
export default function StudentsTable({
  students,
  columns,
  isSelectable,
  emptyText,
  fileName,
  filters,
  action,
}) {
  const grid = useRef(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const isRowSelectable = useMemo(
    () => isSelectable && (({ data }) => isSelectable(data)),
    [isSelectable]
  );

  const close = () => {
    if (working) return;
    setConfirming(false);
    setError("");
  };
  const confirm = async () => {
    setWorking(true);
    setError("");
    try {
      await action.run(selected.map(({ _id }) => _id));
      grid.current?.api?.deselectAll();
      setConfirming(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "That did not work. Check your connection and try again."
      );
    } finally {
      setWorking(false);
    }
  };

  if (!students.length && !filters) {
    return (
      <div className="table-card">
        <p className="table-empty">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-toolbar">
        {filters}
        <input
          type="search"
          value={search}
          onChange={({ target }) => setSearch(target.value)}
          placeholder="Search name, email, mobile…"
          aria-label="Search students"
        />
        <div className="table-actions">
          <button
            type="button"
            className="btn-plain"
            onClick={() => grid.current.api.exportDataAsCsv({ fileName })}
          >
            Download list
          </button>
          {action && (
            <button
              type="button"
              className="btn-main"
              disabled={!selected.length}
              onClick={() => setConfirming(true)}
            >
              {action.label}
              {selected.length > 0 && ` (${selected.length})`}
            </button>
          )}
        </div>
      </div>
      <div className="ag-theme-alpine table-grid">
        <AgGridReact
          ref={grid}
          rowData={students}
          columnDefs={columns}
          defaultColDef={DEFAULT_COLUMN}
          getRowId={getRowId}
          quickFilterText={search}
          isRowSelectable={isRowSelectable}
          rowSelection="multiple"
          suppressRowClickSelection
          onSelectionChanged={({ api }) => setSelected(api.getSelectedRows())}
          domLayout="autoHeight"
          pagination
          paginationPageSize={10}
          rowHeight={48}
          headerHeight={44}
          suppressCellFocus
          overlayNoRowsTemplate={`<span>${emptyText}</span>`}
        />
      </div>

      {action && (
        <Modal show={confirming} onHide={close} centered>
          <Modal.Header closeButton>
            <Modal.Title>{action.question}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <ul className="mb-0">
              {selected.map((student) => (
                <li key={student._id}>
                  {studentName(student)} ({student.email})
                </li>
              ))}
            </ul>
            {error && (
              <p className="text-danger mt-3 mb-0" role="alert">
                {error}
              </p>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={close}>
              Cancel
            </Button>
            <Button variant={action.danger ? "danger" : "dark"} onClick={confirm} disabled={working}>
              {working ? "Saving…" : action.confirmLabel}
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}

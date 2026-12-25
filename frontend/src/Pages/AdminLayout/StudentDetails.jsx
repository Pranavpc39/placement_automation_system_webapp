import React, { useCallback, useEffect, useMemo, useState } from "react";
import useApi from "../../utils/useApi";
import StudentsTable, { STUDENT_COLUMNS } from "../../Components/Grid/StudentsTable";
import "./AdminForms.css";
import "./Jobs.css";

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "notPlaced", label: "Not placed", test: (student) => !student.isPlaced },
  { key: "placed", label: "Placed", test: (student) => student.isPlaced },
];

export default function StudentDetails() {
  const api = useApi();
  const [students, setStudents] = useState(null);
  const [failed, setFailed] = useState(false);
  const [filterKey, setFilterKey] = useState("all");

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await api.get("/api/students");
      setStudents(data);
    } catch (err) {
      setFailed(true);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => (students || []).filter(FILTERS.find(({ key }) => key === filterKey).test),
    [students, filterKey]
  );

  return (
    <div className="form-page">
      <h1>Edit Student Details</h1>
      {failed && (
        <p className="form-alert" role="alert">
          Could not load the students.{" "}
          <button type="button" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {!students && !failed && <p>Loading students…</p>}
      {students && (
        <StudentsTable
          students={visible}
          columns={STUDENT_COLUMNS}
          emptyText="No students to show."
          fileName={`students_${filterKey}`}
          filters={
            <div className="table-filters" role="group" aria-label="Filter students by placement">
              {FILTERS.map(({ key, label, test }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filterKey === key}
                  onClick={() => setFilterKey(key)}
                >
                  {label} <span>{students.filter(test).length}</span>
                </button>
              ))}
            </div>
          }
        />
      )}
    </div>
  );
}

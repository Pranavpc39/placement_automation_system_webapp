import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useApi from "../../utils/useApi";
import { studentName } from "../../utils/student";
import StudentDetailsFields from "../../Components/StudentDetailsFields";
import {
  emptyForm,
  fromStudent,
  setPath,
  toGuest,
  validate,
} from "../MainLayout/studentForm";
import "./AdminForms.css";
import "./Jobs.css";
import "../MainLayout/StudentInformationForm.css";

// The placement office corrects an approved student's details and marks
export default function StudentEdit() {
  const { studentId } = useParams();
  const api = useApi();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [failed, setFailed] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const back = `/admin/studentdetails/${studentId}`;

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await api.get(`/api/students/${studentId}`);
      setStudent(data);
      setForm(fromStudent(data));
    } catch (err) {
      setFailed(true);
    }
  }, [api, studentId]);

  useEffect(() => {
    load();
  }, [load]);

  const change = (path, value) => {
    setForm((prev) => setPath(prev, path, value));
    setErrors((prev) => (prev[path] ? { ...prev, [path]: undefined } : prev));
  };

  const submit = async (event) => {
    event.preventDefault();
    // Older records lost these when they were approved, so they may be empty
    const found = validate(form, {
      optional: ["panNumber", "permanentAddress.flatNumber", "temporaryAddress.flatNumber"],
    });
    setErrors(found);
    const keys = Object.keys(found);
    if (keys.length) {
      setSaveError(keys.length === 1 ? "One field needs attention." : `${keys.length} fields need attention.`);
      document.getElementById(keys[0])?.focus();
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      await api.patch(`/api/students/${studentId}`, toGuest(form));
      navigate(back, { state: { saved: true } });
    } catch (err) {
      setSaveError(
        err.response?.status === 401
          ? "Your session has expired. Log out and sign in again."
          : err.response?.status === 400
          ? err.response.data?.message || "Some details could not be saved."
          : "Could not save the changes. Check your connection and try again."
      );
      setSaving(false);
    }
  };

  if (!student) {
    return (
      <div className="form-page">
        {failed ? (
          <p className="form-alert" role="alert">
            Could not load this student.{" "}
            <button type="button" onClick={load}>
              Try again
            </button>
          </p>
        ) : (
          <p>Loading student…</p>
        )}
      </div>
    );
  }

  return (
    <form className="form-page info-edit" onSubmit={submit} noValidate>
      <Link className="job-back" to={back}>
        ← {studentName(student)}
      </Link>
      <h1>Edit details</h1>
      <p className="info-intro">
        Changes show on the student's dashboard as soon as you save. CGPA, percentages and
        backlogs are worked out from the marks.
      </p>

      <StudentDetailsFields form={form} errors={errors} change={change} forAdmin />

      <div className="info-submit">
        {saveError && (
          <p className="form-alert" role="alert">
            {saveError}
          </p>
        )}
        <Link className="btn-plain" to={back}>
          Cancel
        </Link>
        <button type="submit" className="btn-main" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

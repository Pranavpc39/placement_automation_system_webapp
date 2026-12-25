import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import useApi from "../../utils/useApi";
import ResumeCard from "../../Components/ResumeCard";
import StudentQueries from "../../Components/StudentQueries";
import { Applications, Details, Results, StudentHeader } from "../../Components/StudentParts";
import "../AdminLayout/AdminForms.css";
import "./StudentDashboard.css";

export default function StudentProfile() {
  const studentId = useSelector((state) => state.userLogin.user.student._id);
  const api = useApi();
  const [student, setStudent] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await api.get(`/api/students/${studentId}`);
      setStudent(data);
    } catch (err) {
      setFailed(true);
    }
  }, [api, studentId]);

  useEffect(() => {
    load();
  }, [load]);

  const error = failed && (
    <p className="form-alert" role="alert">
      Could not load your details.{" "}
      <button type="button" onClick={load}>
        Try again
      </button>
    </p>
  );

  if (!student) {
    return <div className="form-page">{error || <p>Loading your dashboard…</p>}</div>;
  }

  return (
    <div className="form-page">
      {error}
      <StudentHeader student={student} canChangePhoto />

      <div className="record-layout">
        <div>
          <ResumeCard student={student} onUploaded={load} />
          <section className="form-card">
            <div className="card-title">
              <h2>My applications</h2>
              <Link className="btn-plain" to="/student/companies">
                Find jobs
              </Link>
            </div>
            <Applications
              applications={student.jobApplications}
              empty="You have not applied for any jobs yet."
            />
          </section>
          <StudentQueries studentId={studentId} />
          <Results student={student} />
        </div>
        <div>
          <Details student={student} showAadhaar />
        </div>
      </div>
    </div>
  );
}

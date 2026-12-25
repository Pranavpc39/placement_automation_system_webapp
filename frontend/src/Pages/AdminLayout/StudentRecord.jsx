import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import MailOutline from "@mui/icons-material/MailOutline";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import useApi from "../../utils/useApi";
import { openResume } from "../../utils/openResume";
import {
  Applications,
  Details,
  Results,
  Section,
  StudentHeader,
} from "../../Components/StudentParts";
import "./AdminForms.css";
import "./Jobs.css";

export default function StudentRecord() {
  const { studentId } = useParams();
  const api = useApi();
  const { state } = useLocation();
  const [student, setStudent] = useState(null);
  const [failed, setFailed] = useState(false);
  const [resumeFailed, setResumeFailed] = useState(false);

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

  const back = (
    <Link className="job-back" to="/admin/studentdetails">
      ← All students
    </Link>
  );

  if (!student) {
    return (
      <div className="form-page">
        {back}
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
    <div className="form-page">
      {back}
      {state?.saved && (
        <p className="form-saved" role="status">
          Changes saved.
        </p>
      )}
      <StudentHeader student={student} canChangePhoto>
        <nav aria-label="Contact this student">
          <a href={`mailto:${student.email}`}>
            <MailOutline aria-hidden="true" /> Email
          </a>
          <a href={`tel:${student.mobileNumber}`}>
            <PhoneOutlined aria-hidden="true" /> Call
          </a>
          <Link to={`/admin/studentdetails/${student._id}/edit`}>
            <EditOutlined aria-hidden="true" /> Edit details
          </Link>
          {student.resume ? (
            <button
              type="button"
              className="is-main"
              onClick={async () => setResumeFailed(!(await openResume(api, student._id)))}
            >
              <DescriptionOutlined aria-hidden="true" />{" "}
              {resumeFailed ? "Could not open, try again" : "Open resume"}
            </button>
          ) : (
            <span>
              <DescriptionOutlined aria-hidden="true" /> No resume yet
            </span>
          )}
        </nav>
      </StudentHeader>

      <div className="record-layout">
        <div>
          <Section title="Applications">
            <Applications
              applications={student.jobApplications}
              jobLink={(job) => `/admin/jobapplications/${job._id}`}
              empty="This student has not applied for any jobs yet."
            />
          </Section>
          <Results student={student} />
        </div>
        <div>
          <Details student={student} />
        </div>
      </div>
    </div>
  );
}

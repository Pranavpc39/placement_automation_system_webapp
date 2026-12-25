import React, { useState } from "react";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import UploadFileOutlined from "@mui/icons-material/UploadFileOutlined";
import useApi from "../utils/useApi";
import { openResume } from "../utils/openResume";
import { Section } from "./StudentParts";

const fileSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Pick or drop a PDF, check the name, then upload it
export default function ResumeCard({ student, onUploaded }) {
  const api = useApi();
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  const choose = (files) => {
    setMessage(null);
    if (files.length === 0) return;
    if (files.length > 1) setMessage({ error: "Choose one file only." });
    else if (files[0].type !== "application/pdf")
      setMessage({ error: "Your resume must be a PDF file." });
    else setFile(files[0]);
  };

  const upload = async () => {
    setUploading(true);
    setMessage(null);
    // The server names the file from the fields, so they must come before it
    const form = new FormData();
    form.append("studentId", student._id);
    form.append("collegeRegistrationNumber", student.collegeRegistrationNumber);
    form.append("firstName", student.name.firstName);
    form.append("resume", file);
    try {
      await api.post("/api/students/resume", form, { timeout: 120000 });
      setFile(null);
      setMessage({ done: "Your resume is uploaded." });
      onUploaded();
    } catch (err) {
      setMessage({
        error:
          err.response?.status === 401
            ? "Your session has expired. Log out and sign in again."
            : "Could not upload your resume. Check your connection and try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Section title="Resume">
      {student.resume && (
        <p className="resume-current">
          <DescriptionOutlined aria-hidden="true" />
          <span>Your resume is on file.</span>
          <button
            type="button"
            className="resume-open"
            onClick={async () => {
              if (!(await openResume(api, student._id))) {
                setMessage({ error: "Could not open your resume. Try again." });
              }
            }}
          >
            Open resume
          </button>
        </p>
      )}
      {file ? (
        <div className="resume-chosen">
          <span>
            <strong>{file.name}</strong> {fileSize(file.size)}
          </span>
          <button
            type="button"
            className="btn-plain"
            onClick={() => setFile(null)}
            disabled={uploading}
          >
            Cancel
          </button>
          <button type="button" className="btn-main" onClick={upload} disabled={uploading}>
            {uploading ? "Uploading…" : student.resume ? "Replace resume" : "Upload resume"}
          </button>
        </div>
      ) : (
        <label
          className={"resume-drop" + (dragging ? " is-over" : "")}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            choose(e.dataTransfer.files);
          }}
        >
          <input
            type="file"
            accept="application/pdf"
            onChange={({ target }) => {
              choose(target.files);
              target.value = "";
            }}
          />
          <UploadFileOutlined aria-hidden="true" />
          <span>
            <strong>{student.resume ? "Choose a new resume" : "Choose your resume"}</strong>
            or drop a PDF here
          </span>
        </label>
      )}
      {message && (
        <p
          className={message.error ? "form-alert" : "resume-done"}
          role={message.error ? "alert" : "status"}
        >
          {message.error || message.done}
        </p>
      )}
    </Section>
  );
}

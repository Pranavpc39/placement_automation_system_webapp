import React, { useState } from "react";
import useApi from "../utils/useApi";
import JobFields from "./JobFields";
import JobPreview from "./JobPreview";
import { fromJob, toJobPayload, validateJob, withoutErrors } from "../Pages/AdminLayout/jobForm";

export default function EditJobForm({ job: saved, onSaved }) {
  const api = useApi();
  const [initial, setInitial] = useState(() => fromJob(saved));
  const [job, setJob] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const changed = JSON.stringify(job) !== JSON.stringify(initial);

  const change = (changes) => {
    setJob((prev) => ({ ...prev, ...changes }));
    setErrors((prev) => withoutErrors(prev, changes));
    setMessage(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateJob(job, initial.visitDate);
    setErrors(found);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const payload = toJobPayload(job, saved.company?._id);
    // The form has no time of day, so only send a date that was changed
    if (job.visitDate === initial.visitDate) delete payload.testDay;

    setSaving(true);
    setMessage(null);
    try {
      await api.patch(`/api/jobs/${saved._id}`, payload);
      setInitial(job);
      setMessage({ text: "Changes saved." });
      onSaved();
    } catch (err) {
      setMessage({
        failed: true,
        text:
          err.response?.status === 401
            ? "Your session has expired. Log out and sign in again."
            : "Could not save the changes. Check your connection and try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-layout">
      <form onSubmit={handleSubmit} noValidate>
        <JobFields job={job} errors={errors} onChange={change} />
        {message && (
          <p className={message.failed ? "form-alert" : "job-message"} role="status">
            {message.text}
          </p>
        )}
        <div className="job-save">
          <button type="submit" className="btn-main" disabled={!changed || saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
          {changed && !saving && (
            <button
              type="button"
              className="btn-plain"
              onClick={() => {
                setJob(initial);
                setErrors({});
              }}
            >
              Discard changes
            </button>
          )}
        </div>
      </form>
      <JobPreview
        companyName={saved.company?.name || ""}
        company={saved.company}
        locations={saved.company?.jobLocation || []}
        job={job}
      />
    </div>
  );
}

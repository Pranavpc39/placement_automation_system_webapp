import React, { useState } from "react";
import Modal from "react-bootstrap/Modal";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Cancel from "@mui/icons-material/Cancel";
import useApi from "../utils/useApi";
import getCompanyLogo from "../utils/companyLogos";
import { applicationsClosed, eligibilityRules } from "../utils/eligibility";
import { formatDate } from "../utils/student";
import { offerLabel } from "../Pages/AdminLayout/jobForm";

// One job with the student's own marks next to each rule, and the Apply button
export default function JobDialog({ job, student, applied, blocked, onApplied, onWithdrawn, onClose }) {
  const api = useApi();
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const { company } = job;
  // Placed students got the job, so there is nothing to withdraw
  const placedHere =
    student.isPlaced && student.companyPlaced === company?.name && student.jobRole === job.jobRole;
  const canWithdraw = applied && onWithdrawn && !applicationsClosed(job) && !placedHere;

  const withdraw = async () => {
    setApplying(true);
    setError("");
    try {
      await api.delete(`/api/jobapplications/job/${job._id}`);
      setConfirmWithdraw(false);
      onWithdrawn(job._id);
    } catch (err) {
      const status = err.response?.status;
      setError(
        status === 401
          ? "Your session has expired. Log out and sign in again."
          : status === 400 || status === 404
          ? err.response?.data?.message || "This application can't be withdrawn."
          : "Could not withdraw your application. Check your connection and try again."
      );
      setConfirmWithdraw(false);
    } finally {
      setApplying(false);
    }
  };

  const apply = async () => {
    setApplying(true);
    setError("");
    try {
      await api.post("/api/jobapplications", { studentId: student._id, jobId: job._id });
      onApplied(job._id);
    } catch (err) {
      const status = err.response?.status;
      setError(
        status === 401
          ? "Your session has expired. Log out and sign in again."
          : status === 400
          ? "You can't apply for this job. The rules or your details may have changed. Refresh the page to check."
          : "Could not send your application. Check your connection and try again."
      );
    } finally {
      setApplying(false);
    }
  };

  const facts = [
    ["Salary", job.compensation > 0 && `${job.compensation} LPA`],
    ["Offer", offerLabel(job.offerType)],
    ["Date of visit", formatDate(job.testDay)],
    ["Location", company?.jobLocation?.join(", ")],
    ["Bond", job.bondDurationMonths > 0 ? `${job.bondDurationMonths} months` : "No bond"],
  ];

  return (
    <Modal
      show
      onHide={() => !applying && onClose()}
      size="lg"
      scrollable
      centered
      fullscreen="sm-down"
      className="adm-dialog theme-student"
      aria-labelledby="job-title"
    >
      <Modal.Header closeButton>
        <div className="jobview-head">
          <img src={getCompanyLogo(company)} alt="" />
          <div>
            <h2 id="job-title">{job.jobRole}</h2>
            <p>{company?.name}</p>
          </div>
        </div>
      </Modal.Header>
      <Modal.Body>
        <dl className="jobview-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || "Not given"}</dd>
            </div>
          ))}
        </dl>

        <h3>Who can apply</h3>
        <table className="jobview-rules">
          <thead>
            <tr>
              <th scope="col">Rule</th>
              <th scope="col">Needed</th>
              <th scope="col">Yours</th>
            </tr>
          </thead>
          <tbody>
            {eligibilityRules(job, student).map(({ label, need, have, ok }) => (
              <tr key={label} className={ok ? undefined : "is-failed"}>
                <th scope="row">{label}</th>
                <td>{need}</td>
                <td>
                  {ok ? (
                    <CheckCircle fontSize="inherit" titleAccess="Matches" />
                  ) : (
                    <Cancel fontSize="inherit" titleAccess="Does not match" />
                  )}{" "}
                  {have}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {job.jobDescription && (
          <>
            <h3>About the job</h3>
            <p className="jobview-text">{job.jobDescription}</p>
          </>
        )}
        {company?.overview && (
          <>
            <h3>About {company.name}</h3>
            <p className="jobview-text">{company.overview}</p>
          </>
        )}
      </Modal.Body>
      <Modal.Footer className="jobview-foot">
        {error ? (
          <p className="form-alert" role="alert">
            {error}
          </p>
        ) : confirmWithdraw ? (
          <p className="jobview-confirm">
            Withdraw this application? You can apply again until the visit day.
          </p>
        ) : applied ? (
          <p className="jobview-applied" role="status">
            <CheckCircle fontSize="small" aria-hidden="true" /> You have applied for this job.
          </p>
        ) : (
          <p>{blocked || "You can withdraw your application until the visit day."}</p>
        )}
        {confirmWithdraw ? (
          <>
            <button type="button" className="btn-plain" onClick={() => setConfirmWithdraw(false)} disabled={applying}>
              Keep it
            </button>
            <button type="button" className="btn-danger" onClick={withdraw} disabled={applying}>
              {applying ? "Withdrawing…" : "Withdraw"}
            </button>
          </>
        ) : (
          <>
            {canWithdraw && (
              <button
                type="button"
                className="btn-plain is-danger"
                onClick={() => setConfirmWithdraw(true)}
                disabled={applying}
              >
                Withdraw application
              </button>
            )}
            <button type="button" className="btn-plain" onClick={onClose} disabled={applying}>
              Close
            </button>
          </>
        )}
        {!applied && !blocked && !confirmWithdraw && (
          <button type="button" className="btn-main" onClick={apply} disabled={applying}>
            {applying ? "Applying…" : "Apply"}
          </button>
        )}
      </Modal.Footer>
    </Modal>
  );
}

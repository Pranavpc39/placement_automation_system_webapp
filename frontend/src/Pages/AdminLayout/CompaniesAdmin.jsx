import React, { useCallback, useEffect, useMemo, useState } from "react";
import Modal from "react-bootstrap/Modal";
import useApi from "../../utils/useApi";
import getCompanyLogo from "../../utils/companyLogos";
import FormField from "../../Components/FormField";
import "./AdminForms.css";
import "./Jobs.css";

const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const toForm = (company = {}) => ({
  name: company.name || "",
  email: company.email || "",
  locations: (company.jobLocation || []).join(", "),
  overview: company.overview || "",
});

const problem = (err, fallback) =>
  err.response?.status === 401
    ? "Your session has expired. Log out and sign in again."
    : err.response?.status === 400
    ? err.response.data?.message || fallback
    : fallback;

// Add or change one company, upload its logo, or delete it
function CompanyDialog({ company, onClose, onSaved }) {
  const api = useApi();
  const editing = Boolean(company?._id);
  const [form, setForm] = useState(() => toForm(company || {}));
  const [logoFile, setLogoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const change = (name) => ({ target }) => {
    setForm((prev) => ({ ...prev, [name]: target.value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const chooseLogo = ({ target }) => {
    const file = target.files?.[0];
    target.value = "";
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return setErrors((e) => ({ ...e, logo: "Choose a PNG, JPG or WebP image." }));
    if (file.size > 1024 * 1024) return setErrors((e) => ({ ...e, logo: "Choose an image under 1 MB." }));
    setErrors((e) => ({ ...e, logo: undefined }));
    setLogoFile(file);
  };
  const preview = useMemo(() => (logoFile ? URL.createObjectURL(logoFile) : ""), [logoFile]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const save = async (event) => {
    event.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = "Enter the company name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Enter the company's email, like jobs@company.com.";
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setBusy(true);
    setMessage("");
    const payload = {
      name: form.name,
      email: form.email,
      overview: form.overview,
      jobLocation: form.locations.split(","),
    };
    let id = company?._id;
    try {
      if (editing) await api.patch(`/api/companies/${id}`, payload);
      else ({ data: id } = await api.post("/api/companies", payload));
    } catch (err) {
      setMessage(problem(err, "Could not save the company. Try again."));
      setBusy(false);
      return;
    }
    if (logoFile) {
      const upload = new FormData();
      upload.append("logo", logoFile);
      try {
        await api.post(`/api/companies/${id}/logo`, upload, { timeout: 60000 });
      } catch (err) {
        setBusy(false);
        onSaved(`${form.name.trim()} is saved, but the logo could not be uploaded. Open it and try again.`, true);
        return;
      }
    }
    onSaved(`${form.name.trim()} is saved.`);
  };

  const remove = async () => {
    setBusy(true);
    setMessage("");
    try {
      await api.delete(`/api/companies/${company._id}`);
      onSaved(`${company.name} is deleted.`);
    } catch (err) {
      setMessage(problem(err, "Could not delete the company. Try again."));
      setConfirmDelete(false);
      setBusy(false);
    }
  };

  return (
    <Modal show onHide={() => !busy && onClose()} centered className="adm-dialog" size="lg">
      <form onSubmit={save} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>{editing ? company.name : "Add company"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="company-logo-edit">
            <img src={preview || getCompanyLogo(company || form.name)} alt="" />
            <div>
              <label className="btn-plain" htmlFor="logo">
                {company?.logo || logoFile ? "Change logo" : "Upload logo"}
              </label>
              <input id="logo" type="file" accept={LOGO_TYPES.join(",")} onChange={chooseLogo} hidden />
              <p className="form-hint">
                {logoFile ? `${logoFile.name} will be uploaded when you save.` : "PNG, JPG or WebP, under 1 MB. A square image looks best."}
              </p>
              {errors.logo && <p className="form-error">{errors.logo}</p>}
            </div>
          </div>
          <div className="form-grid">
            <FormField name="name" label="Company name" error={errors.name}>
              <input type="text" value={form.name} onChange={change("name")} autoComplete="off" />
            </FormField>
            <FormField name="email" label="Company email" hint="Each company needs its own email" error={errors.email}>
              <input type="email" value={form.email} onChange={change("email")} autoComplete="off" />
            </FormField>
            <FormField name="locations" label="Job locations" hint="Separate places with commas, like Pune, Mumbai" optional wide>
              <input type="text" value={form.locations} onChange={change("locations")} autoComplete="off" />
            </FormField>
            <FormField name="overview" label="About the company" hint="Students see this in the job details" optional wide>
              <textarea rows={5} value={form.overview} onChange={change("overview")} />
            </FormField>
          </div>
          {message && (
            <p className="form-alert" role="alert">
              {message}
            </p>
          )}
        </Modal.Body>
        <Modal.Footer className="event-footer is-editing">
          {confirmDelete ? (
            <>
              <span className="event-confirm">Delete {company.name}? This can't be undone.</span>
              <button type="button" className="btn-plain" onClick={() => setConfirmDelete(false)} disabled={busy}>
                Keep it
              </button>
              <button type="button" className="btn-danger" onClick={remove} disabled={busy}>
                {busy ? "Deleting…" : "Delete company"}
              </button>
            </>
          ) : (
            <>
              {editing && company.jobCount === 0 && (
                <button type="button" className="btn-plain is-danger" onClick={() => setConfirmDelete(true)} disabled={busy}>
                  Delete
                </button>
              )}
              {editing && company.jobCount > 0 && (
                <span className="form-hint company-jobs-note">
                  Has {company.jobCount} job{company.jobCount === 1 ? "" : "s"}, so it can't be deleted.
                </span>
              )}
              <button type="button" className="btn-plain" onClick={onClose} disabled={busy}>
                Cancel
              </button>
              <button type="submit" className="btn-main" disabled={busy}>
                {busy ? "Saving…" : editing ? "Save changes" : "Add company"}
              </button>
            </>
          )}
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function CompaniesAdmin() {
  const api = useApi();
  const [companies, setCompanies] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState(null); // a company, {} for a new one, or null
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await api.get("/api/companies");
      setCompanies(data);
    } catch (err) {
      setFailed(true);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = (companies || []).filter((c) =>
    words.every((word) => [c.name, c.email, ...(c.jobLocation || [])].join(" ").toLowerCase().includes(word))
  );

  return (
    <div className="form-page">
      <div className="jobs-title">
        <h1>Companies</h1>
        <button type="button" className="btn-main" onClick={() => setOpened({})}>
          Add company
        </button>
      </div>

      {notice && (
        <p className={notice.error ? "form-alert" : "form-saved"} role="status">
          {notice.text}
        </p>
      )}
      {failed && (
        <p className="form-alert" role="alert">
          Could not load the companies.{" "}
          <button type="button" onClick={load}>
            Try again
          </button>
        </p>
      )}

      <section className="form-card">
        <div className="companies-tools">
          <span>{companies ? `${companies.length} companies` : "Loading…"}</span>
          <input
            type="search"
            placeholder="Search name, email or city…"
            aria-label="Search companies"
            value={search}
            onChange={({ target }) => setSearch(target.value)}
          />
        </div>
        {companies && visible.length === 0 && (
          <p className="company-empty">{search ? `No companies match “${search}”.` : "No companies yet."}</p>
        )}
        <ul className="job-list company-list">
          {visible.map((company) => (
            <li key={company._id}>
              <button type="button" onClick={() => setOpened(company)}>
                <img src={getCompanyLogo(company)} alt="" />
                <span>
                  <strong>{company.name}</strong>
                  {company.email}
                </span>
                <span>{(company.jobLocation || []).join(", ") || "No locations given"}</span>
                <span className="job-date">
                  {company.jobCount} job{company.jobCount === 1 ? "" : "s"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {opened && (
        <CompanyDialog
          key={opened._id || "new"}
          company={opened._id ? opened : null}
          onClose={() => setOpened(null)}
          onSaved={(text, error) => {
            setOpened(null);
            setNotice({ text, error });
            load();
          }}
        />
      )}
    </div>
  );
}

import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import useApi from "../../utils/useApi";
import { formatDate } from "../../utils/student";
import FormField from "../../Components/FormField";
import "./AdminForms.css";
import "./Jobs.css";

const EMPTY = { name: "", email: "", password: "" };

// The token holds the signed-in admin's id
const idFromToken = (token = "") => {
  try {
    return JSON.parse(atob(token.split(".")[1])).id;
  } catch (err) {
    return null;
  }
};

// Admins add and remove other admins; nobody can sign up as one
export default function Admins() {
  const api = useApi();
  const myId = idFromToken(useSelector((state) => state.userLogin.user?.token));
  const [admins, setAdmins] = useState(null);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [removing, setRemoving] = useState(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await api.get("/api/admin/admins");
      setAdmins(data);
    } catch (err) {
      setFailed(true);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const change = (name) => ({ target }) => {
    setForm((prev) => ({ ...prev, [name]: target.value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const add = async (event) => {
    event.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = "Enter their name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Enter an email address, like name@college.edu.";
    if (form.password.length < 8) found.password = "Use at least 8 characters.";
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const { data } = await api.post("/api/admin/admins", form);
      setForm(EMPTY);
      setMessage({ done: `${data.name} can now log in at the admin login with this email and password.` });
      await load();
    } catch (err) {
      setMessage({
        error:
          err.response?.status === 401
            ? "Your session has expired. Log out and sign in again."
            : err.response?.data?.message || "Could not add the admin. Try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (admin) => {
    setMessage(null);
    try {
      await api.delete(`/api/admin/admins/${admin._id}`);
      setRemoving(null);
      setMessage({ done: `${admin.name || admin.email} is no longer an admin.` });
      await load();
    } catch (err) {
      setRemoving(null);
      setMessage({ error: err.response?.data?.message || "Could not remove the admin. Try again." });
    }
  };

  return (
    <div className="form-page">
      <h1>Admins</h1>
      <p className="admins-intro">
        Admins can post jobs, approve students and see every student's details. Only add people
        from the placement office.
      </p>

      {message && (
        <p className={message.error ? "form-alert" : "form-saved"} role={message.error ? "alert" : "status"}>
          {message.error || message.done}
        </p>
      )}

      <div className="admins-layout">
        <section className="form-card" aria-labelledby="admins-list">
          <h2 id="admins-list">Everyone with admin access</h2>
          {failed && (
            <p className="form-alert" role="alert">
              Could not load the admins.{" "}
              <button type="button" onClick={load}>
                Try again
              </button>
            </p>
          )}
          {!admins && !failed && <p>Loading…</p>}
          {admins && (
            <ul className="admins-list">
              {admins.map((admin) => (
                <li key={admin._id}>
                  <div>
                    <strong>
                      {admin.name || "No name"}
                      {admin._id === myId && " (you)"}
                    </strong>
                    <span>{admin.email}</span>
                    {admin.createdAt && <small>Added on {formatDate(admin.createdAt)}</small>}
                  </div>
                  {admin._id !== myId &&
                    admins.length > 1 &&
                    (removing === admin._id ? (
                      <span className="admins-confirm">
                        Remove?
                        <button type="button" className="btn-plain" onClick={() => setRemoving(null)}>
                          Keep
                        </button>
                        <button type="button" className="btn-danger" onClick={() => remove(admin)}>
                          Remove
                        </button>
                      </span>
                    ) : (
                      <button type="button" className="btn-plain is-danger" onClick={() => setRemoving(admin._id)}>
                        Remove
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          )}
        </section>

        <form className="form-card" onSubmit={add} noValidate aria-labelledby="admins-add">
          <h2 id="admins-add">Add an admin</h2>
          <div className="form-grid">
            <FormField name="name" label="Name" error={errors.name} wide>
              <input type="text" value={form.name} onChange={change("name")} autoComplete="off" />
            </FormField>
            <FormField name="email" label="Email" error={errors.email} wide>
              <input type="email" value={form.email} onChange={change("email")} autoComplete="off" />
            </FormField>
            <FormField
              name="password"
              label="Password"
              hint="At least 8 characters. Give it to them in person, not by email."
              error={errors.password}
              wide
            >
              <input type="password" value={form.password} onChange={change("password")} autoComplete="new-password" />
            </FormField>
          </div>
          <button type="submit" className="btn-main admins-submit" disabled={saving}>
            {saving ? "Adding…" : "Add admin"}
          </button>
        </form>
      </div>
    </div>
  );
}

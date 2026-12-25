import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useApi from "../../utils/useApi";
import StudentDetailsFields from "../../Components/StudentDetailsFields";
import { logoutAction } from "../../store/userLoginSlice";
import { emptyForm, fromGuest, setPath, toGuest, validate } from "./studentForm";
import "../../Components/Sidebar.css";
import "../../Components/MainNavigation.css";
import "../AdminLayout/AdminForms.css";
import "./StudentInformationForm.css";

// The token holds the new student's id; the server signs it as { id }
const idFromToken = (token = "") => {
  try {
    return JSON.parse(atob(token.split(".")[1])).id;
  } catch (err) {
    return null;
  }
};


export default function StudentInformationForm() {
  const user = useSelector((state) => state.userLogin.user);
  const api = useApi();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const guestId = idFromToken(user?.token);

  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState("");
  const [view, setView] = useState("loading"); // loading | failed | form | sent
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Only new students who have signed up belong here
  useEffect(() => {
    if (user?.userType !== "GUEST" || !guestId) navigate("/student-signup", { replace: true });
  }, [user, guestId, navigate]);

  const load = useCallback(async () => {
    setView("loading");
    try {
      const { data } = await api.get(`/api/guests/${guestId}`);
      setForm(fromGuest(data));
      setFeedback(data.reverted ? data.feedback || "" : "");
      // Details were sent and are waiting to be checked
      setView(data.name?.firstName && !data.reverted ? "sent" : "form");
    } catch (err) {
      setView(err.response?.status === 401 ? "expired" : "failed");
    }
  }, [api, guestId]);

  useEffect(() => {
    if (guestId) load();
  }, [guestId, load]);

  const change = (path, value) => {
    setForm((prev) => setPath(prev, path, value));
    setErrors((prev) => (prev[path] ? { ...prev, [path]: undefined } : prev));
  };

  const logout = () => {
    localStorage.removeItem("userLogin");
    dispatch(logoutAction());
    navigate("/");
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      setSaveError(
        `${Object.keys(found).length === 1 ? "One field needs" : `${Object.keys(found).length} fields need`} your attention.`
      );
      document.getElementById(first)?.focus();
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      await api.patch(`/api/guests/${guestId}`, toGuest(form));
      setFeedback("");
      setView("sent");
      window.scrollTo(0, 0);
    } catch (err) {
      setSaveError(
        err.response?.status === 401
          ? "Your session has expired. Log out, log in again and send your details."
          : "Could not send your details. Check your connection and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (view === "loading" || view === "failed" || view === "expired") {
    return (
      <main className="pas-public theme-student info-page">
        <div className="info-wrap">
          {view === "loading" ? (
            <p>Loading your details…</p>
          ) : (
            <p className="form-alert" role="alert">
              {view === "expired"
                ? "Your session has expired. Log out and log in again."
                : "Could not load your details."}{" "}
              <button type="button" onClick={view === "expired" ? logout : load}>
                {view === "expired" ? "Log out" : "Try again"}
              </button>
            </p>
          )}
        </div>
      </main>
    );
  }

  if (view === "sent") {
    return (
      <main className="pas-public theme-student info-page">
        <div className="info-wrap">
          <section className="form-card info-sent" aria-labelledby="sent-title">
            <h1 id="sent-title">Your details have been sent</h1>
            <p>
              The placement office will check them. Once they approve them, log in again with the
              same email and password to open your student dashboard.
            </p>
            <p>If something is wrong, they will send your details back with a note, and you can fix them here.</p>
            <div className="info-actions">
              <button type="button" className="btn-plain" onClick={() => setView("form")}>
                Change my details
              </button>
              <button type="button" className="btn-main" onClick={logout}>
                Log out
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="pas-public theme-student info-page">
      <form className="info-wrap" onSubmit={submit} noValidate>
        <h1>Your details</h1>
        <p className="info-intro">
          Fill these in once. The placement office checks them, then your student account is
          ready. Every field is needed.
        </p>

        {feedback && (
          <div className="form-alert info-feedback" role="alert">
            <strong>The placement office sent your details back:</strong> {feedback}
          </div>
        )}

        <StudentDetailsFields form={form} errors={errors} change={change} />

        <div className="info-submit">
          {saveError && (
            <p className="form-alert" role="alert">
              {saveError}
            </p>
          )}
          <button type="submit" className="btn-main" disabled={saving}>
            {saving ? "Sending…" : "Send for checking"}
          </button>
        </div>
      </form>
    </main>
  );
}

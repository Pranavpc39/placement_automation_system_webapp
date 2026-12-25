import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector, useStore } from "react-redux";
import LoginImage from "../../assets/login-admin.svg";
import FormField from "../../Components/FormField";
import { loginAdminAction } from "../../store/userLoginSlice";
import AuthLayout, { loginProblem } from "./AuthLayout";

export default function LoginAdmin() {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);
  const user = useSelector((state) => state.userLogin.user);
  const dispatch = useDispatch();
  const store = useStore();
  const navigate = useNavigate();

  // Only an admin session may go to /admin; anyone else signed in would be
  // bounced straight back here by the admin guard, looping forever
  useEffect(() => {
    if (user?.token && user.userType === "ADMIN") navigate("/admin", { replace: true });
  }, [user, navigate]);

  const change = ({ target }) => {
    setCredentials((prev) => ({ ...prev, [target.name]: target.value }));
    setErrors((prev) => ({ ...prev, [target.name]: undefined }));
    setProblem("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!credentials.email.trim()) found.email = "Enter your email address.";
    if (!credentials.password) found.password = "Enter your password.";
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setSending(true);
    setProblem("");
    await dispatch(loginAdminAction({ ...credentials, email: credentials.email.trim() }));
    setSending(false);
    // A failed login leaves an error in the store; a successful one moves on
    const { user: signedIn, error } = store.getState().userLogin;
    if (!signedIn && error) setProblem(loginProblem(String(error)));
  };

  return (
    <AuthLayout
      forAdmin
      title="Admin login"
      intro="For the placement office team."
      image={LoginImage}
    >
      <form onSubmit={submit} noValidate>
        <FormField name="email" label="Email address" error={errors.email}>
          <input
            type="email"
            autoComplete="email"
            value={credentials.email}
            onChange={change}
            autoFocus
          />
        </FormField>
        <FormField name="password" label="Password" error={errors.password}>
          <input
            type="password"
            autoComplete="current-password"
            value={credentials.password}
            onChange={change}
          />
        </FormField>
        {problem && (
          <p className="form-alert" role="alert">
            {problem}
          </p>
        )}
        <button type="submit" className="btn-main" disabled={sending}>
          {sending ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="auth-switch">
        No admin account? <Link to="/admin-signup">How to get one</Link>
      </p>
      <p className="auth-other">
        Student? <Link to="/student-login">Student login</Link>
      </p>
    </AuthLayout>
  );
}

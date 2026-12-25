import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector, useStore } from "react-redux";
import LoginImage from "../../assets/login.svg";
import FormField from "../../Components/FormField";
import { HOME_FOR } from "../../Components/MainNavigation";
import { loginAnyAction } from "../../store/userLoginSlice";
import AuthLayout, { loginProblem } from "./AuthLayout";

// Students, new students who are still filling in their details, and admins
// can all sign in here; each goes to their own pages
export default function Login() {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);
  const user = useSelector((state) => state.userLogin.user);
  const dispatch = useDispatch();
  const store = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const home = user?.token && HOME_FOR[user.userType];
    if (home) navigate(home, { replace: true });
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
    await dispatch(loginAnyAction({ ...credentials, email: credentials.email.trim() }));
    setSending(false);
    // A failed login leaves an error in the store; a successful one moves on
    const { user: signedIn, error } = store.getState().userLogin;
    if (!signedIn && error) setProblem(loginProblem(String(error)));
  };

  return (
    <AuthLayout
      title="Log in"
      intro="Use the email and password of your student account."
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
        New here? <Link to="/student-signup">Create a student account</Link>
      </p>
      <p className="auth-other">
        Placement office? <Link to="/admin-login">Admin login</Link>
      </p>
    </AuthLayout>
  );
}

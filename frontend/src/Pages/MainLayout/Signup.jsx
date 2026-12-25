import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import SignupImage from "../../assets/signup.svg";
import FormField from "../../Components/FormField";
import { registerGuestsAction } from "../../store/userLoginSlice";
import AuthLayout from "./AuthLayout";

const EMPTY = { collegeRegistrationNumber: "", email: "", password: "", confirmPassword: "" };

const validate = ({ collegeRegistrationNumber, email, password, confirmPassword }) => {
  const errors = {};
  if (!collegeRegistrationNumber.trim()) {
    errors.collegeRegistrationNumber = "Enter your college registration number.";
  } else if (collegeRegistrationNumber.trim().length !== 8) {
    errors.collegeRegistrationNumber = "The registration number has 8 characters.";
  }
  if (!email.trim()) errors.email = "Enter your email address.";
  else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "Enter an email like name@example.com.";
  if (!password) errors.password = "Choose a password.";
  else if (password.length < 6) errors.password = "Use at least 6 characters.";
  if (!confirmPassword) errors.confirmPassword = "Type the password again.";
  else if (password && confirmPassword !== password) errors.confirmPassword = "The passwords don't match.";
  return errors;
};

export default function Signup() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const change = ({ target }) => {
    setForm((prev) => ({ ...prev, [target.name]: target.value }));
    setErrors((prev) => ({ ...prev, [target.name]: undefined }));
    setProblem("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setSending(true);
    setProblem("");
    const { error } = await dispatch(
      registerGuestsAction({
        collegeRegistrationNumber: form.collegeRegistrationNumber.trim(),
        email: form.email.trim(),
        password: form.password,
      })
    );
    setSending(false);
    if (!error) {
      navigate("/student-information-form");
    } else if (error.status === 400 || /duplicate|E11000/i.test(error.message || "")) {
      setProblem("An account with this email or registration number already exists. Log in instead.");
    } else if (!error.status) {
      setProblem("Could not reach the server. Check your connection and try again.");
    } else {
      setProblem("Could not create your account. Try again in a moment.");
    }
  };

  const field = (name, label, type, autoComplete, hint) => (
    <FormField name={name} label={label} hint={hint} error={errors[name]}>
      <input type={type} autoComplete={autoComplete} value={form[name]} onChange={change} />
    </FormField>
  );

  return (
    <AuthLayout
      title="Create a student account"
      intro="Next, you'll fill in your personal and academic details. The placement office checks them before you can apply to jobs."
      image={SignupImage}
    >
      <form onSubmit={submit} noValidate>
        {field("collegeRegistrationNumber", "College registration number", "text", "off", "8 characters, as on your college ID card")}
        {field("email", "Email address", "email", "email")}
        {field("password", "Password", "password", "new-password", "At least 6 characters")}
        {field("confirmPassword", "Type the password again", "password", "new-password")}
        {problem && (
          <p className="form-alert" role="alert">
            {problem} {problem.includes("Log in") && <Link to="/student-login">Go to login</Link>}
          </p>
        )}
        <button type="submit" className="btn-main" disabled={sending}>
          {sending ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/student-login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

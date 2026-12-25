import React from "react";
import { Link } from "react-router-dom";
import SignupImage from "../../assets/signup-admin.svg";
import AuthLayout from "./AuthLayout";

// Only a signed-in admin can add another admin (on the Admins page), so that
// nobody can make themself an admin; this page explains how to get access
export default function SignupAdmin() {
  return (
    <AuthLayout
      forAdmin
      title="Admin accounts"
      intro="For safety, you can't sign up as an admin yourself."
      image={SignupImage}
    >
      <ol className="auth-steps">
        <li>Ask an admin in the placement office to add you on their Admins page.</li>
        <li>They will give you the email and password to use.</li>
        <li>Then log in on the admin login page.</li>
      </ol>
      <Link className="btn-main" to="/admin-login">
        Go to admin login
      </Link>
      <p className="auth-switch">
        Student? <Link to="/student-signup">Create a student account</Link>
      </p>
    </AuthLayout>
  );
}

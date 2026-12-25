import React from "react";
import "../../Components/Sidebar.css";
import "../../Components/MainNavigation.css";
import "../AdminLayout/AdminForms.css";
import "./Auth.css";

// The card and picture shared by the login and sign-up pages.
// forAdmin keeps the orange of the admin side; students get blue.
export default function AuthLayout({ forAdmin = false, title, intro, image, children }) {
  return (
    <main className={forAdmin ? "pas-public auth" : "pas-public theme-student auth"}>
      <div className="auth-grid">
        <section className="auth-card" aria-labelledby="auth-title">
          <p className="auth-kicker">{forAdmin ? "Placement office" : "Students"}</p>
          <h1 id="auth-title">{title}</h1>
          {intro && <p className="auth-intro">{intro}</p>}
          {children}
        </section>
        <img className="auth-picture" src={image} alt="" />
      </div>
    </main>
  );
}

// Turns a failed login into words a person can act on
export const loginProblem = (message = "") =>
  /network|timeout/i.test(message)
    ? "Could not reach the server. Check your connection and try again."
    : "The email or password is wrong.";

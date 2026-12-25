import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList, ResponsiveContainer } from "recharts";
import Interview from "../../assets/interview.svg";
import getCompanyLogo from "../../utils/companyLogos";
import { HOME_FOR } from "../../Components/MainNavigation";
import "../../Components/Sidebar.css";
import "../../Components/MainNavigation.css";
import "./Landing.css";

// Sample figures shown to visitors; not read from the database
const BATCH = { name: "2021–22", placed: 1398, enrolled: 1425, highest: 52, average: 11.5 };
const BY_YEAR = [
  { name: "2018–19", placed: 928 },
  { name: "2019–20", placed: 1118 },
  { name: "2020–21", placed: 1181 },
  { name: "2021–22", placed: 1398 },
];
const BY_BRANCH = [
  { name: "COMP", placed: 346 },
  { name: "IT", placed: 325 },
  { name: "ENTC", placed: 297 },
  { name: "ELE", placed: 201 },
  { name: "MECH", placed: 143 },
  { name: "CIVIL", placed: 86 },
];
const COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "Apple",
  "Facebook",
  "Adobe",
  "PhonePe",
  "BNY Mellon",
  "Nvidia",
];
const BLUE = "#4839f5";

const STEPS = {
  students: [
    ["Create your account", "Sign up, then fill in your personal and academic details once."],
    ["Apply in one click", "See every company that visits and apply to the jobs you are eligible for."],
    ["Follow your progress", "Check visit dates, your applications and the placement office's answers."],
  ],
  office: [
    ["Post jobs", "Add a company, its role, salary and who can apply."],
    ["Check students", "Verify new students' details and see who applied for each job."],
    ["See the results", "Follow placements by month, branch and company."],
  ],
};

const Steps = ({ items }) => (
  <ol className="landing-steps">
    {items.map(([title, text]) => (
      <li key={title}>
        <strong>{title}</strong>
        {text}
      </li>
    ))}
  </ol>
);

const Chart = ({ title, data, label }) => (
  <figure className="landing-chart">
    <figcaption>{title}</figcaption>
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 24, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e6e5f2" />
        <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: "#c9c8d9" }} tick={{ fill: "#5c5a70", fontSize: 13 }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: "#5c5a70", fontSize: 13 }} />
        <Tooltip
          cursor={{ fill: "rgba(72, 57, 245, 0.08)" }}
          formatter={(value) => [value, label]}
        />
        <Bar dataKey="placed" name={label} fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={44}>
          <LabelList dataKey="placed" position="top" fill="#23222e" fontSize={13} fontWeight={600} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </figure>
);

export default function Landing() {
  const user = useSelector((state) => state.userLogin.user);
  const home = user?.token && HOME_FOR[user.userType];
  const placedRate = Math.round((BATCH.placed * 100) / BATCH.enrolled);

  return (
    <main className="pas-public theme-student landing">
      <section className="landing-hero">
        <div className="landing-wrap landing-hero-grid">
          <div>
            <h1>Placement Automation System</h1>
            <p>
              One place for the college placement process. Students apply to companies, and the
              placement office runs every drive and its reports.
            </p>
            <div className="landing-actions">
              {home ? (
                <Link className="btn-main" to={home}>
                  Open your dashboard
                </Link>
              ) : (
                <>
                  <Link className="btn-main" to="/student-login">
                    Student login
                  </Link>
                  <Link className="btn-outline" to="/student-signup">
                    Create a student account
                  </Link>
                </>
              )}
            </div>
            {!home && (
              <p className="landing-office">
                Placement office? <Link to="/admin-login">Admin login</Link>
              </p>
            )}
          </div>
          <img src={Interview} alt="" />
        </div>
      </section>

      <section className="landing-wrap landing-section">
        <h2>Where our students work</h2>
        <ul className="landing-logos">
          {COMPANIES.map((name) => (
            <li key={name}>
              <img src={getCompanyLogo(name)} alt={name} />
            </li>
          ))}
        </ul>
      </section>

      <section className="landing-band">
        <div className="landing-wrap landing-section">
          <h2>How it works</h2>
          <div className="landing-two">
            <div className="landing-card">
              <h3>For students</h3>
              <Steps items={STEPS.students} />
              <Link to={home || "/student-signup"}>{home ? "Open your dashboard" : "Create a student account"}</Link>
            </div>
            <div className="landing-card">
              <h3>For the placement office</h3>
              <Steps items={STEPS.office} />
              <Link to="/admin-login">Admin login</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-wrap landing-section">
        <h2>Placement results</h2>
        <p className="landing-note">Sample figures for the {BATCH.name} batch.</p>
        <dl className="landing-stats">
          <div className="is-lead">
            <dt>Students placed</dt>
            <dd>{BATCH.placed.toLocaleString("en-IN")}</dd>
            <dd className="landing-rate">{placedRate}% of enrolled</dd>
          </div>
          <div>
            <dt>Students enrolled</dt>
            <dd>{BATCH.enrolled.toLocaleString("en-IN")}</dd>
          </div>
          <div>
            <dt>Highest salary</dt>
            <dd>
              {BATCH.highest} <span>LPA</span>
            </dd>
          </div>
          <div>
            <dt>Average salary</dt>
            <dd>
              {BATCH.average.toFixed(2)} <span>LPA</span>
            </dd>
          </div>
        </dl>
        <div className="landing-two">
          <Chart title="Students placed each year" data={BY_YEAR} label="Placed" />
          <Chart title={`Students placed by branch, ${BATCH.name}`} data={BY_BRANCH} label="Placed" />
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-wrap">
          <div>
            <strong>PAS</strong>
            <p>Placement Automation System</p>
          </div>
          <nav aria-label="Footer">
            <ul>
              <li>
                <Link to="/student-login">Student login</Link>
              </li>
              <li>
                <Link to="/student-signup">Create a student account</Link>
              </li>
              <li>
                <Link to="/admin-login">Admin login</Link>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </main>
  );
}

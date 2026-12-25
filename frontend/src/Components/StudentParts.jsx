import React from "react";
import { Link } from "react-router-dom";
import WarningAmber from "@mui/icons-material/WarningAmber";
import getCompanyLogo from "../utils/companyLogos";
import { formatDate, placementText, studentName } from "../utils/student";
import ProfilePhoto from "./ProfilePhoto";
import "./StudentParts.css";

// The pieces of a student's record, shared by the admin's student page and the
// student's own dashboard. `student` is the answer of GET /api/students/:id.

const YEARS = [
  ["firstYear", "First"],
  ["secondYear", "Second"],
  ["thirdYear", "Third"],
  ["fourthYear", "Fourth"],
];
const EXAMS = [
  ["tenth", "10th"],
  ["twelth", "12th"],
  ["diploma", "Diploma"],
];

const sentence = (text) => text && text[0].toUpperCase() + text.slice(1).toLowerCase();
const period = (start, end) => [start, end].filter(Boolean).join(" to ");

const formatAddress = (address) =>
  address &&
  [
    ...new Set([
      address.flatNo,
      address.street,
      address.area,
      address.city,
      address.district,
      address.state,
      address.pincode,
    ]),
  ]
    .filter(Boolean)
    .join(", ");

const percentage = (exam) =>
  exam?.totalMarks ? Number(((exam.scoredMarks * 100) / exam.totalMarks).toFixed(2)) : null;

// The backend stores 0 for a semester that has no result yet
const Cgpa = ({ value }) =>
  value ? (
    <span className="cgpa">
      <span className="cgpa-track" aria-hidden="true">
        <span style={{ width: `${Math.min(value, 10) * 10}%` }} />
      </span>
      {value}
    </span>
  ) : (
    "-"
  );

const Backlogs = ({ active, passive }) =>
  active || passive ? (
    <>
      {active > 0 && (
        <span className="backlog-active">
          <WarningAmber fontSize="inherit" aria-hidden="true" /> {active} active
        </span>
      )}
      {active > 0 && passive > 0 && ", "}
      {passive > 0 && `${passive} passive`}
    </>
  ) : (
    "None"
  );

export const Section = ({ title, children }) => (
  <section className="form-card">
    <h2>{title}</h2>
    {children}
  </section>
);

const Facts = ({ rows }) => (
  <dl className="record-facts">
    {rows.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value || value === 0 ? value : <span>Not filled</span>}</dd>
      </div>
    ))}
  </dl>
);

const Table = ({ head, rows }) => (
  <div className="record-table">
    <table>
      <thead>
        <tr>
          {head.map((label) => (
            <th key={label} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, cells }) => (
          <tr key={key}>
            {cells.map((cell, index) => (
              <td key={head[index]}>{cell ?? "-"}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// Name, status and the numbers that decide eligibility. `children` are links.
export function StudentHeader({ student, canChangePhoto = false, children }) {
  const academic = student.academicDetails?.[0];
  const stats = academic && [
    { label: "CGPA", value: academic.cgpa, unit: "of 10", lead: true },
    ...EXAMS.filter(([key]) => academic[key]?.totalMarks).map(([key, label]) => ({
      label,
      value: percentage(academic[key]),
      unit: "%",
    })),
    {
      label: "Active backlogs",
      value: academic.activeBacklogs,
      warn: academic.activeBacklogs > 0,
    },
    { label: "Passive backlogs", value: academic.passiveBacklogs },
    { label: "Year down", value: academic.yeardown ? "Yes" : "No", warn: academic.yeardown },
  ];

  return (
    <div className="record-top">
      <header className="record-head">
        <ProfilePhoto key={student._id} student={student} canChange={canChangePhoto} />
        <div className="record-name">
          <h1>{studentName(student)}</h1>
          <p>
            {[academic?.branch, `Year ${student.currentYear}`, student.collegeRegistrationNumber]
              .filter(Boolean)
              .join(" | ")}
          </p>
          <span className={`status-pill is-${student.isPlaced ? "placed" : "pending"}`}>
            {placementText(student) || "Not placed"}
            {student.isPlaced && student.jobRole && `, ${student.jobRole}`}
          </span>
        </div>
        {children}
      </header>
      {stats && (
        <dl className="record-stats">
          {stats.map(({ label, value, unit, lead, warn }) => (
            <div key={label} className={lead ? "is-lead" : warn ? "is-warn" : undefined}>
              <dt>
                {warn && <WarningAmber fontSize="inherit" aria-hidden="true" />} {label}
              </dt>
              <dd>
                {value}
                {unit && <span>{unit === "%" ? unit : ` ${unit}`}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

// `jobLink` gives the address of a job; without it the rows are not links
export function Applications({ applications, jobLink, empty }) {
  const shown = (applications || []).filter(({ job }) => job);
  if (shown.length === 0) return <p className="record-empty">{empty}</p>;
  const Row = jobLink ? Link : "div";
  return (
    <ul className="record-jobs">
      {shown.map(({ _id, job }) => (
        <li key={_id}>
          <Row {...(jobLink && { to: jobLink(job) })}>
            <img src={getCompanyLogo(job.company)} alt="" />
            <span>
              <strong>{job.jobRole}</strong>
              {job.company?.name}
            </span>
            {job.testDay && <span>Visit on {formatDate(job.testDay)}</span>}
          </Row>
        </li>
      ))}
    </ul>
  );
}

export function Results({ student }) {
  const academic = student.academicDetails?.[0];
  const exams = EXAMS.filter(([key]) => academic?.[key]?.totalMarks);
  const years = YEARS.filter(([key]) => academic?.[key]?.startYear);
  return (
    <>
      {years.length > 0 && (
        <Section title="Engineering results">
          <Table
            head={["Year", "Semester 1 CGPA", "Semester 2 CGPA", "Backlogs"]}
            rows={years.map(([key, label]) => {
              const year = academic[key];
              return {
                key,
                cells: [
                  <>
                    <strong>{label}</strong> {period(year.startYear, year.endYear)}
                  </>,
                  <Cgpa value={year.cgpaSem1} />,
                  <Cgpa value={year.cgpaSem2} />,
                  <Backlogs active={year.activeBacklog} passive={year.passiveBacklog} />,
                ],
              };
            })}
          />
        </Section>
      )}

      {exams.length > 0 && (
        <Section title="School results">
          <Table
            head={["Exam", "Board", "Marks", "Percentage"]}
            rows={exams.map(([key, label]) => {
              const exam = academic[key];
              return {
                key,
                cells: [
                  <>
                    <strong>{label}</strong> {period(exam.startYear, exam.passingYear)}
                  </>,
                  exam.board,
                  `${exam.scoredMarks} of ${exam.totalMarks}`,
                  `${percentage(exam)}%`,
                ],
              };
            })}
          />
        </Section>
      )}
    </>
  );
}

export function Details({ student, showAadhaar }) {
  const personal = student.personalDetails?.[0];
  const address = student.addressDetails?.[0];
  const permanent = formatAddress(address?.permanentAddress);
  const temporary = formatAddress(address?.temporaryAddress);
  return (
    <>
      <Section title="Contact">
        <Facts
          rows={[
            ["Email", student.email],
            ["Alternate email", personal?.alternateEmail],
            ["Mobile", student.mobileNumber],
            ["Permanent address", permanent],
            [
              "Temporary address",
              temporary && temporary === permanent ? "Same as permanent" : temporary,
            ],
          ]}
        />
      </Section>
      <Section title="College">
        <Facts
          rows={[
            ["PRN", personal?.prnNumber],
            ["Division", student.division],
            ["Roll number", student.rollNumber],
          ]}
        />
      </Section>
      <Section title="Personal">
        <Facts
          rows={[
            ["Full name", Object.values(student.name || {}).filter(Boolean).join(" ")],
            ["Gender", sentence(student.gender)],
            ["Date of birth", formatDate(personal?.dateOfBirth)],
            ...(showAadhaar
              ? [
                  ["Aadhaar number", personal?.aadharNumber],
                  ["PAN", personal?.pancardNumber],
                ]
              : []),
          ]}
        />
      </Section>
    </>
  );
}

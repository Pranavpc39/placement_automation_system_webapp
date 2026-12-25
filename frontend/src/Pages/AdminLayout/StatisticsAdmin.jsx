import React, { useState } from "react";
import CurrentYearPieChart from "../../Components/PieChartCurrentYear";
import LineChartMonthlyPlaced from "../../Components/LineChartMonthlyPlaced";
import BiaxialBarChartCurrentYear from "../../Components/BiaxialBarChartCurrentYear";
import { BRANCHES, MONTHLY, SALARY, TOP_COMPANIES } from "../../Components/placementSample";
import getCompanyLogo from "../../utils/companyLogos";
import "./AdminForms.css";
import "./PlacementStatistics.css";

// Recharts needs colours, not CSS variables: the brand and dark navy of each side
const COLORS = {
  admin: { brand: "#e9a630", dark: "#2b2a3a" },
  student: { brand: "#4839f5", dark: "#1f1c47" },
};

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);
const rate = ({ placed, enrolled }) => Math.round((placed * 100) / enrolled);
const highest = (rows, value) => rows.reduce((a, b) => (value(b) > value(a) ? b : a));

const placed = sum(BRANCHES.map((branch) => branch.placed));
const enrolled = sum(BRANCHES.map((branch) => branch.enrolled));
const bestMonth = highest(MONTHLY, (month) => month.placed);
const bestBranch = highest(BRANCHES, rate);

const Card = ({ title, text, className = "", children }) => (
  <section className={`form-card ${className}`}>
    <h2>{title}</h2>
    {text && <p className="stats-text">{text}</p>}
    {children}
  </section>
);

// Students see the same page in their colours (forStudents)
export default function StatisticsAdmin({ forStudents = false }) {
  const { brand, dark } = COLORS[forStudents ? "student" : "admin"];
  const [branchIndex, setBranchIndex] = useState(0);

  return (
    <div className="form-page stats-page">
      <h1>Placement Statistics</h1>
      <p className="stats-sample">
        {forStudents
          ? "These are sample figures, not this year's real results."
          : "These are sample figures. They are not connected to your students and jobs yet."}
      </p>

      <dl className="stats-summary">
        <div className="is-lead">
          <dt>Students placed</dt>
          <dd>{placed.toLocaleString("en-IN")}</dd>
          <dd className="stats-rate">
            <span className="stats-track" aria-hidden="true">
              <span style={{ width: `${rate({ placed, enrolled })}%` }} />
            </span>
            {rate({ placed, enrolled })}% of enrolled
          </dd>
        </div>
        <div>
          <dt>Students enrolled</dt>
          <dd>{enrolled.toLocaleString("en-IN")}</dd>
        </div>
        <div>
          <dt>Highest salary</dt>
          <dd>
            {SALARY.highest} <span>LPA</span>
          </dd>
        </div>
        <div>
          <dt>Average salary</dt>
          <dd>
            {SALARY.average} <span>LPA</span>
          </dd>
        </div>
      </dl>

      <div className="stats-grid">
        <Card
          title="Placements by month"
          text={`${bestMonth.name} was the busiest month, with ${bestMonth.placed} students placed.`}
        >
          <LineChartMonthlyPlaced backgroundColor={brand} height={270} />
        </Card>

        <Card title="Placed students by branch" text="Choose a branch to see its share.">
          <div className="stats-branches">
            <CurrentYearPieChart
              backgroundColor={brand}
              height={240}
              activeIndex={branchIndex}
              onActiveChange={setBranchIndex}
            />
            <ul>
              {BRANCHES.map((branch, index) => (
                <li key={branch.name}>
                  <button
                    type="button"
                    aria-pressed={index === branchIndex}
                    onMouseEnter={() => setBranchIndex(index)}
                    onFocus={() => setBranchIndex(index)}
                    onClick={() => setBranchIndex(index)}
                  >
                    {branch.name} <span>{branch.placed}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <Card
        title="Enrolled and placed"
        text={`${bestBranch.name} has the best result, with ${rate(bestBranch)}% of its students placed.`}
      >
        <BiaxialBarChartCurrentYear
          backgroundColor={brand}
          secondaryColor={dark}
          height={300}
          barCategoryGap="22%"
        />
      </Card>

      <Card title="Top 5 companies by salary" className="stats-companies">
        <div className="stats-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Salary</th>
                <th scope="col">Placed</th>
                {BRANCHES.map(({ name }) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
                <th scope="col">Male</th>
                <th scope="col">Female</th>
                <th scope="col">Total salary</th>
              </tr>
            </thead>
            <tbody>
              {TOP_COMPANIES.map((company) => {
                const total = sum(company.branches);
                return (
                  <tr key={company.name}>
                    <th scope="row">
                      <img src={getCompanyLogo(company.name)} alt="" />
                      {company.name}
                    </th>
                    <td>
                      <strong>{company.salary} LPA</strong>
                    </td>
                    <td>
                      <strong>{total}</strong>
                    </td>
                    {company.branches.map((count, index) => (
                      <td key={BRANCHES[index].name} className={count ? undefined : "is-zero"}>
                        {count}
                      </td>
                    ))}
                    <td>{company.male}</td>
                    <td>{company.female}</td>
                    <td>{company.salary * total} LPA</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

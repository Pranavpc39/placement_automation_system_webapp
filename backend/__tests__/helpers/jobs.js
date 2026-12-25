import { api } from "./testApp.js";
import Job from "../../models/jobModel.js";

let next = 1;
const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString();

export async function makeCompany(adminToken, fields = {}) {
  const n = next++;
  const { status, data } = await api("POST", "/api/companies", {
    token: adminToken,
    body: { name: `Company ${n}`, email: `jobs${n}@company.example`, jobLocation: "Pune", ...fields },
  });
  if (status !== 201) throw new Error(`Company not created: ${JSON.stringify(data)}`);
  return data;
}

// A job any test student can apply to, unless options say otherwise
export async function makeJob(adminToken, { company, salary = 8, visitInDays = 30, branches = ["COMP"], cgpa = 7 } = {}) {
  const companyId = company || (await makeCompany(adminToken));
  const { status, data } = await api("POST", "/api/jobs", {
    token: adminToken,
    body: {
      company: companyId,
      jobRole: "Engineer",
      compensation: salary,
      jobDescription: "Test job",
      testDay: inDays(visitInDays),
      offerType: "FTE",
      bondDurationMonths: 0,
      eligibility: {
        branchesAllowed: branches,
        cgpa,
        tenth: 60,
        twelth: 60,
        activeBacklogsAllowed: 0,
        passiveBacklogsAllowed: 0,
        yeardownAllowed: false,
      },
    },
  });
  if (status !== 201) throw new Error(`Job not created: ${status} ${JSON.stringify(data)}`);
  // Creating a job returns no id, and each test company has one job
  const job = await Job.findOne({ company: companyId }).sort({ createdAt: -1 });
  return { jobId: String(job._id), companyId };
}

export const apply = (token, jobId) => api("POST", "/api/jobapplications", { token, body: { jobId } });
export const place = (adminToken, jobId, studentIds) =>
  api("POST", `/api/jobs/${jobId}/placed`, { token: adminToken, body: { placedStudents: studentIds } });

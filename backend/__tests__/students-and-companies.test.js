import { startApp, stopApp, api, makeAdmin, fileForm, removeUploads } from "./helpers/testApp.js";
import { makeStudent, details } from "./helpers/students.js";
import { makeCompany, makeJob } from "./helpers/jobs.js";

let admin, student, other;
const companies = [];
beforeAll(async () => {
  await startApp();
  admin = await makeAdmin();
  student = await makeStudent(admin);
  other = await makeStudent(admin);
});
afterAll(async () => {
  [student, other].forEach(({ id }) => removeUploads("profilePhoto", id));
  companies.forEach((id) => removeUploads("companyLogos", id));
  await stopApp();
});

const record = async (id) => {
  const { data } = await api("GET", `/api/students/${id}`, { token: admin });
  return Array.isArray(data) ? data[0] : data;
};

describe("Admins editing a student", () => {
  test("saves details and marks, and the CGPA follows", async () => {
    const changed = details(student.n, { sgpa: 7 });
    changed.rollNumber = 77;
    changed.permanentAddress = { ...changed.permanentAddress, flatNumber: "221B" };
    const { status } = await api("PATCH", `/api/students/${student.id}`, { token: admin, body: changed });
    expect(status).toBe(204);
    const saved = await record(student.id);
    expect(saved.rollNumber).toBe(77);
    expect(JSON.stringify(saved)).toContain("221B");
    expect(JSON.stringify(saved.academicDetails)).toMatch(/"cgpa":7\b/);
  });

  test("students can't edit their own record", async () => {
    expect((await api("PATCH", `/api/students/${student.id}`, { token: student.token, body: { rollNumber: 1 } })).status).toBe(401);
  });

  test("another student's mobile number is refused", async () => {
    const { status, data } = await api("PATCH", `/api/students/${student.id}`, {
      token: admin,
      body: { mobileNumber: String(9800000000 + other.n) },
    });
    expect(status).toBe(400);
    expect(data.message).toMatch(/mobile/i);
  });
});

describe("Profile photos", () => {
  test("a student uploads and sees their own photo", async () => {
    const form = fileForm("photo", "image/png");
    expect((await api("POST", `/api/students/${student.id}/photo`, { token: student.token, form })).status).toBe(201);
    const seen = await api("GET", `/api/students/${student.id}/photo`, { token: student.token });
    expect(seen.status).toBe(200);
    expect(seen.headers.get("content-type")).toContain("png");
  });

  test("photos are private", async () => {
    expect((await api("GET", `/api/students/${student.id}/photo`)).status).toBe(401);
    expect((await api("GET", `/api/students/${student.id}/photo`, { token: other.token })).status).toBe(403);
    expect((await api("GET", `/api/students/${student.id}/photo`, { token: admin })).status).toBe(200);
  });

  test("other people's photos and non-images are refused", async () => {
    const png = fileForm("photo", "image/png");
    expect((await api("POST", `/api/students/${other.id}/photo`, { token: student.token, form: png })).status).toBe(403);
    const html = fileForm("photo", "text/html", Buffer.from("<script>"));
    expect((await api("POST", `/api/students/${student.id}/photo`, { token: student.token, form: html })).status).toBe(400);
  });
});

describe("Companies", () => {
  test("the list has every company and its number of jobs", async () => {
    const withJob = await makeJob(admin);
    const without = await makeCompany(admin);
    companies.push(withJob.companyId, without);
    const { status, data } = await api("GET", "/api/companies", { token: student.token });
    expect(status).toBe(200);
    expect(data.find((c) => c._id === withJob.companyId).jobCount).toBe(1);
    expect(data.find((c) => c._id === without).jobCount).toBe(0);
  });

  test("an admin edits a company, but only its allowed fields", async () => {
    const id = await makeCompany(admin);
    companies.push(id);
    const { status, data } = await api("PATCH", `/api/companies/${id}`, {
      token: admin,
      body: { name: "Renamed", jobLocation: ["Nashik", " Pune "], logoPath: "../../server.js" },
    });
    expect(status).toBe(200);
    expect(data.name).toBe("Renamed");
    expect(data.jobLocation).toEqual(["Nashik", "Pune"]);
    expect(data.logoPath).toBeUndefined();
    expect((await api("PATCH", `/api/companies/${id}`, { token: student.token, body: { name: "x" } })).status).toBe(401);
  });

  test("two companies can't share an email", async () => {
    await makeCompany(admin, { email: "same@company.example" });
    const { status } = await api("POST", "/api/companies", { token: admin, body: { name: "Twin", email: "same@company.example" } });
    expect(status).toBe(400);
  });

  test("a logo is uploaded and shown to anyone; SVGs are refused", async () => {
    const id = await makeCompany(admin);
    companies.push(id);
    const uploaded = await api("POST", `/api/companies/${id}/logo`, { token: admin, form: fileForm("logo", "image/png") });
    expect(uploaded.status).toBe(201);
    const logo = await api("GET", uploaded.data.logo);
    expect(logo.status).toBe(200);
    expect(logo.headers.get("content-type")).toContain("png");
    const svg = fileForm("logo", "image/svg+xml", Buffer.from("<svg/>"));
    expect((await api("POST", `/api/companies/${id}/logo`, { token: admin, form: svg })).status).toBe(400);
  });

  test("a company with jobs can't be deleted; one without can", async () => {
    const { companyId } = await makeJob(admin);
    companies.push(companyId);
    expect((await api("DELETE", `/api/companies/${companyId}`, { token: admin })).status).toBe(400);
    const empty = await makeCompany(admin);
    expect((await api("DELETE", `/api/companies/${empty}`, { token: admin })).status).toBe(200);
  });
});

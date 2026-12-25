import { startApp, stopApp, api, makeAdmin } from "./helpers/testApp.js";
import { makeStudent } from "./helpers/students.js";
import { makeJob, apply, place } from "./helpers/jobs.js";

let admin;
beforeAll(async () => {
  await startApp();
  admin = await makeAdmin();
});
afterAll(stopApp);

describe("Applying for jobs", () => {
  test("an eligible student can apply, and applying twice is harmless", async () => {
    const student = await makeStudent(admin);
    const { jobId } = await makeJob(admin);
    expect((await apply(student.token, jobId)).status).toBe(201);
    expect((await apply(student.token, jobId)).status).toBe(200);
  });

  test("a student below the CGPA cut-off can't apply", async () => {
    const student = await makeStudent(admin, { sgpa: 6 });
    const { jobId } = await makeJob(admin, { cgpa: 7 });
    expect((await apply(student.token, jobId)).status).toBe(400);
  });

  test("a student from another branch can't apply", async () => {
    const student = await makeStudent(admin, { branch: "MECH" });
    const { jobId } = await makeJob(admin, { branches: ["COMP"] });
    expect((await apply(student.token, jobId)).status).toBe(400);
  });

  test("applications close after the visit day", async () => {
    const student = await makeStudent(admin);
    const { jobId } = await makeJob(admin, { visitInDays: -2 });
    const { status, data } = await apply(student.token, jobId);
    expect(status).toBe(400);
    expect(data.message).toMatch(/closed/i);
  });

  test("a student can't apply on someone else's behalf", async () => {
    const student = await makeStudent(admin);
    const other = await makeStudent(admin);
    const { jobId } = await makeJob(admin);
    await api("POST", "/api/jobapplications", { token: student.token, body: { jobId, studentId: other.id } });
    const { data } = await api("GET", `/api/students/${other.id}/jobApplications`, { token: other.token });
    expect(JSON.stringify(data)).not.toContain(jobId);
  });
});

describe("Placed students (dream job is 20 LPA or more)", () => {
  test("placed in a normal job: may apply to a dream job only", async () => {
    const student = await makeStudent(admin);
    const first = await makeJob(admin, { salary: 8 });
    await apply(student.token, first.jobId);
    expect((await place(admin, first.jobId, [student.id])).status).toBeLessThan(300);

    const normal = await makeJob(admin, { salary: 10 });
    const dream = await makeJob(admin, { salary: 24 });
    expect((await apply(student.token, normal.jobId)).status).toBe(400);
    expect((await apply(student.token, dream.jobId)).status).toBe(201);
  });

  test("placed in a dream job: may not apply again", async () => {
    const student = await makeStudent(admin);
    const dream = await makeJob(admin, { salary: 30 });
    await apply(student.token, dream.jobId);
    await place(admin, dream.jobId, [student.id]);
    const another = await makeJob(admin, { salary: 40 });
    expect((await apply(student.token, another.jobId)).status).toBe(400);
  });

  test("the placed company is the job's company", async () => {
    const student = await makeStudent(admin);
    const job = await makeJob(admin);
    await apply(student.token, job.jobId);
    await place(admin, job.jobId, [student.id]);
    const { data } = await api("GET", `/api/students/${student.id}`, { token: admin });
    const record = Array.isArray(data) ? data[0] : data;
    const company = await api("GET", `/api/companies/${job.companyId}`, { token: admin });
    expect(record.companyPlaced).toBe(company.data.name);
  });
});

describe("Withdrawing an application", () => {
  test("works before the visit day", async () => {
    const student = await makeStudent(admin);
    const { jobId } = await makeJob(admin);
    await apply(student.token, jobId);
    expect((await api("DELETE", `/api/jobapplications/job/${jobId}`, { token: student.token })).status).toBe(204);
    expect((await api("DELETE", `/api/jobapplications/job/${jobId}`, { token: student.token })).status).toBe(404);
  });

  test("is refused once placed through that job", async () => {
    const student = await makeStudent(admin);
    const { jobId } = await makeJob(admin);
    await apply(student.token, jobId);
    await place(admin, jobId, [student.id]);
    expect((await api("DELETE", `/api/jobapplications/job/${jobId}`, { token: student.token })).status).toBe(400);
  });
});

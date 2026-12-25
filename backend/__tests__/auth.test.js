import { startApp, stopApp, api, makeAdmin } from "./helpers/testApp.js";
import { makeStudent, signUp } from "./helpers/students.js";

let admin, student, other;
beforeAll(async () => {
  await startApp();
  admin = await makeAdmin();
  student = await makeStudent(admin);
  other = await makeStudent(admin);
});
afterAll(stopApp);

const lifetimeDays = (token) => {
  const { iat, exp } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
  return (exp - iat) / 86400;
};

describe("Logging in", () => {
  test("a login lasts 7 days", () => {
    expect(lifetimeDays(admin)).toBe(7);
    expect(lifetimeDays(student.token)).toBe(7);
  });

  test("a wrong password is refused", async () => {
    const { status } = await api("POST", "/api/students/login", { body: { email: student.email, password: "wrong" } });
    expect(status).toBe(401);
  });

  test("admin email works in any case", async () => {
    const { data } = await api("POST", "/api/admin/login", { body: { email: "ADMIN@test.local", password: "admin-pass-1" } });
    expect(data.token).toBeTruthy();
  });
});

describe("Who can see what", () => {
  test("a student sees their own record but not another student's", async () => {
    expect((await api("GET", `/api/students/${student.id}`, { token: student.token })).status).toBe(200);
    expect((await api("GET", `/api/students/${other.id}`, { token: student.token })).status).toBe(403);
    expect((await api("GET", `/api/students/${other.id}/jobApplications`, { token: student.token })).status).toBe(403);
  });

  test("an admin sees any student", async () => {
    expect((await api("GET", `/api/students/${other.id}`, { token: admin })).status).toBe(200);
  });

  test("the student list is for admins only", async () => {
    expect((await api("GET", "/api/students", { token: student.token })).status).toBe(401);
    expect((await api("GET", "/api/students")).status).toBe(401);
  });

  test("resumes are not public files", async () => {
    expect((await api("GET", `/uploads/resumes/${student.id}_resume.pdf`)).status).toBe(404);
    expect((await api("GET", `/api/students/${student.id}/resume`)).status).toBe(401);
  });
});

describe("New students waiting for approval", () => {
  test("can't read or change each other's forms", async () => {
    const one = await signUp();
    const two = await signUp();
    expect((await api("GET", `/api/guests/${two.guestId}`, { token: one.guestToken })).status).toBe(403);
    expect((await api("PATCH", `/api/guests/${two.guestId}`, { token: one.guestToken, body: { gender: "MALE" } })).status).toBe(403);
    expect((await api("DELETE", `/api/guests/${two.guestId}`, { token: one.guestToken })).status).toBe(403);
  });

  test("can't change their login email or give themselves feedback", async () => {
    const one = await signUp();
    await api("PATCH", `/api/guests/${one.guestId}`, {
      token: one.guestToken,
      body: { email: "taken@example.com", feedback: "Approved by me" },
    });
    const { data } = await api("GET", `/api/guests/${one.guestId}`, { token: one.guestToken });
    expect(data.email).toBe(one.email);
    expect(data.feedback || "").toBe("");
  });

  test("signing up twice with the same email is refused", async () => {
    const { status } = await api("POST", "/api/guests", {
      body: { collegeRegistrationNumber: "NEW1", email: student.email, password: "x-pass-123" },
    });
    expect(status).toBe(400);
  });

  test("approval keeps the flat number and PAN", async () => {
    const { data } = await api("GET", `/api/students/${student.id}`, { token: admin });
    const record = Array.isArray(data) ? data[0] : data;
    const text = JSON.stringify(record);
    expect(text).toContain("B-204");
    expect(text).toMatch(/ABCDE\d{4}F/);
  });
});

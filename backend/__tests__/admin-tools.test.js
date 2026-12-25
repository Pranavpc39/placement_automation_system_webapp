import Admin from "../models/adminModel.js";
import { startApp, stopApp, api, makeAdmin, idOf } from "./helpers/testApp.js";
import { makeStudent } from "./helpers/students.js";

let admin, student;
beforeAll(async () => {
  await startApp();
  admin = await makeAdmin();
  student = await makeStudent(admin);
});
afterAll(stopApp);

describe("Admins", () => {
  test("an admin adds another, who can then log in", async () => {
    const added = await api("POST", "/api/admin/admins", {
      token: admin,
      body: { name: "Officer", email: "officer@test.local", password: "officer-pass" },
    });
    expect(added.status).toBe(201);
    expect(added.data.password).toBeUndefined();
    const stored = await Admin.findOne({ email: "officer@test.local" });
    expect(stored.password).not.toBe("officer-pass");
    const login = await api("POST", "/api/admin/login", { body: { email: "officer@test.local", password: "officer-pass" } });
    expect(login.data.token).toBeTruthy();
  });

  test("bad requests are refused", async () => {
    const send = (token, body) => api("POST", "/api/admin/admins", { token, body });
    expect((await send(admin, { name: "X", email: "officer@test.local", password: "12345678" })).status).toBe(400);
    expect((await send(admin, { name: "X", email: "short@test.local", password: "123" })).status).toBe(400);
    expect((await send(student.token, { name: "X", email: "s@test.local", password: "12345678" })).status).toBe(401);
    expect((await send(undefined, { name: "X", email: "n@test.local", password: "12345678" })).status).toBe(401);
  });

  test("the list never shows passwords", async () => {
    const { data } = await api("GET", "/api/admin/admins", { token: admin });
    expect(data.length).toBeGreaterThanOrEqual(2);
    data.forEach((one) => expect(one.password).toBeUndefined());
  });

  test("an admin can't remove themself, and removed admins lose access", async () => {
    const officer = (await api("POST", "/api/admin/login", { body: { email: "officer@test.local", password: "officer-pass" } })).data.token;
    expect((await api("DELETE", `/api/admin/admins/${idOf(officer)}`, { token: officer })).status).toBe(400);
    expect((await api("DELETE", `/api/admin/admins/${idOf(officer)}`, { token: admin })).status).toBe(204);
    expect((await api("GET", "/api/admin/admins", { token: officer })).status).toBe(401);
  });
});

describe("Questions from students", () => {
  test("students see only their own questions; admins reply", async () => {
    const other = await makeStudent(admin);
    const asked = await api("POST", "/api/studentQuery", { token: student.token, body: { title: "Bond?", description: "Is there a bond?" } });
    expect(asked.status).toBeLessThan(300);
    await api("POST", "/api/studentQuery", { token: other.token, body: { title: "Other", description: "Someone else's" } });

    const mine = (await api("GET", "/api/studentQuery", { token: student.token })).data;
    expect(mine.map((q) => q.title)).toEqual(["Bond?"]);

    const all = (await api("GET", "/api/studentQuery", { token: admin })).data;
    expect(all).toHaveLength(2);
    const question = all.find((q) => q.title === "Bond?");
    expect(question.student.email).toBe(student.email);

    const reply = await api("PATCH", `/api/studentQuery/${question._id}`, {
      token: admin,
      body: { reply: "No bond.", progressStatus: "Closed" },
    });
    expect(reply.status).toBe(200);
    const after = (await api("GET", "/api/studentQuery", { token: student.token })).data[0];
    expect(after.reply).toBe("No bond.");
    expect(after.progressStatus).toBe("Closed");
  });

  test("a student can't reply or close questions", async () => {
    const [question] = (await api("GET", "/api/studentQuery", { token: student.token })).data;
    expect((await api("PATCH", `/api/studentQuery/${question._id}`, { token: student.token, body: { reply: "x" } })).status).toBe(401);
  });
});

describe("Schedule events", () => {
  test("an admin adds, moves and deletes an event", async () => {
    const event = { title: "Aptitude test", start: "2027-02-01T10:00", end: "2027-02-01T12:00" };
    const created = await api("POST", "/api/calendar", { token: admin, body: event });
    expect(created.status).toBe(201);
    const id = created.data;

    const moved = await api("PATCH", `/api/calendar/${id}`, { token: admin, body: { ...event, start: "2027-02-02T10:00", end: "2027-02-02T12:00" } });
    expect(moved.data.start).toBe("2027-02-02T10:00");

    const seen = (await api("GET", "/api/calendar", { token: student.token })).data;
    expect(seen.map((e) => e.title)).toContain("Aptitude test");

    expect((await api("DELETE", `/api/calendar/${id}`, { token: admin })).status).toBe(204);
    expect((await api("DELETE", `/api/calendar/${id}`, { token: admin })).status).toBe(404);
  });

  test("events that end before they start, and students, are refused", async () => {
    expect((await api("POST", "/api/calendar", { token: admin, body: { title: "x", start: "2027-02-02", end: "2027-02-01" } })).status).toBe(400);
    expect((await api("POST", "/api/calendar", { token: student.token, body: { title: "x", start: "2027-02-01", end: "2027-02-02" } })).status).toBe(401);
  });
});

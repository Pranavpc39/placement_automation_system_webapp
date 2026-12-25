// Starts the API on a free port with its own database, which is emptied
// before and after each test file. The real database is never touched
import "dotenv/config";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

// Mongoose 6 behaviour, kept; set so it stops warning about version 7
mongoose.set("strictQuery", true);
import app from "../../app.js";
import Admin from "../../models/adminModel.js";

process.env.JWT_SECRET ||= "test-secret";

const testDatabaseUri = () => {
  if (process.env.MONGO_URI_TEST) return process.env.MONGO_URI_TEST;
  const url = new URL(process.env.MONGO_URI || "mongodb://localhost:27017/pas");
  url.pathname = `/${url.pathname.slice(1) || "pas"}_test`;
  return url.toString();
};

let server;
let base;

export async function startApp() {
  const uri = testDatabaseUri();
  await mongoose.connect(uri);
  // Refuse to run on a database whose name doesn't say it is for tests
  if (!/test/i.test(mongoose.connection.name)) {
    throw new Error(`Tests only run on a database with "test" in its name, not "${mongoose.connection.name}"`);
  }
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
}

export async function stopApp() {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}

// fetch with JSON in and out. `token` signs in; `form` sends a FormData
export async function api(method, url, { token, body, form } = {}) {
  const response = await fetch(base + url, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: form || (body && JSON.stringify(body)),
  });
  const text = await response.text();
  let data = text;
  try {
    data = JSON.parse(text);
  } catch {}
  return { status: response.status, data, headers: response.headers };
}

export const idOf = (token) => JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).id;

export async function makeAdmin(email = "admin@test.local", password = "admin-pass-1") {
  await Admin.create({ name: "Test Admin", email, password });
  const { data } = await api("POST", "/api/admin/login", { body: { email, password } });
  return data.token;
}

// A 1x1 PNG
export const PNG = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cf00000301010018dd8db40000000049454e44ae426082",
  "hex"
);
export const fileForm = (field, type, bytes = PNG) => {
  const form = new FormData();
  form.append(field, new Blob([bytes], { type }), "upload");
  return form;
};

// Uploaded files are named after the record's id; remove the test ones
export const removeUploads = (folder, id) => {
  const dir = path.join("uploads", folder);
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir)
    .filter((name) => name.startsWith(String(id)))
    .forEach((name) => fs.rmSync(path.join(dir, name)));
};

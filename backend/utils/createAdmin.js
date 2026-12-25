// Adds an admin from the command line, for a new database that has none yet:
//   npm run admin:create -- <email> <password> "<name>"
// After that, admins add each other from the Admins page.
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Admin from "../models/adminModel.js";

dotenv.config();
const [email, password, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(" ") || "Admin";

if (!email || !password || password.length < 8) {
  console.error('Usage: npm run admin:create -- <email> <password, 8+ characters> "<name>"');
  process.exit(1);
}

await connectDB();
const existing = await Admin.findOne({ email: email.toLowerCase() });
if (existing) {
  console.error(`An admin with the email ${email} already exists.`);
} else {
  await Admin.create({ email, password, name });
  console.log(`Admin ${email} created.`);
}
await mongoose.disconnect();

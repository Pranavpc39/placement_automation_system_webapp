// The Express app without a database connection or a port, so that tests
// can start it on their own database. server.js runs it for real
import express from "express";
import cors from 'cors'
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

import guestRoutes from "./routes/guestRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import jobApplicationRoutes from "./routes/jobApplicationRoutes.js";
import eventRoutes from './routes/eventRoutes.js'
import studentQueryRoutes from "./routes/studentQueryRoutes.js";


const app = express();
// Only the app's own pages may call the API from a browser. Set
// CORS_ORIGINS to a comma-separated list, e.g. https://pas.example.edu
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:3001")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
// Enables us to use the json data sent through req body from client
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Resumes are not served as public files: GET /api/students/:id/resume
// sends one to its own student or an admin

app.get("/", (req, res) => {
  res.send("API is running");
});

app.use("/api/guests", guestRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/jobapplications", jobApplicationRoutes)
app.use("/api/calendar",eventRoutes)
app.use("/api/studentQuery", studentQueryRoutes)
// app.use("/api/products", productRoutes);
// app.use("/api/users", userRoutes);
// app.use("/api/orders", orderRoutes);

// app.get("/api/config/paypal", (req, res) =>
//   res.send(process.env.PAYPAL_CLIENT_ID)
// );

// Adding errorHandler middleware
// This middleware will run when express encounters any errors
// The following middlewares will run in sequence
// Refer: https://reflectoring.io/express-error-handling/

// Middleware error-handler for pages/routes not found
app.use(notFound);

app.use(errorHandler);

app.get("*", (req, res) => {
  return res.status(404).send("No such route exists");
});

export default app;

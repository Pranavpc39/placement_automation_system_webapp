// AsyncHandler handles express async code without need to use the try catch method
import asyncHandler from "express-async-handler";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import Company from "../models/companyModel.js";
import Job from "../models/jobModel.js";

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOGO_DIR = path.join(backendDir, "uploads", "companyLogos");

// The fields an admin may set; anything else in the request is ignored
const companyFields = (body, res, { partial = false } = {}) => {
  const fields = {};
  if (!partial || body.name !== undefined) {
    fields.name = String(body.name || "").trim();
    if (!fields.name) {
      res.status(400);
      throw new Error("Enter the company name");
    }
  }
  if (!partial || body.email !== undefined) {
    fields.email = String(body.email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(fields.email)) {
      res.status(400);
      throw new Error("Enter the company's email address");
    }
  }
  if (body.overview !== undefined) fields.overview = String(body.overview).trim();
  if (body.jobLocation !== undefined) {
    const places = Array.isArray(body.jobLocation) ? body.jobLocation : String(body.jobLocation).split(",");
    fields.jobLocation = places.map((place) => String(place).trim()).filter(Boolean);
  }
  return fields;
};

const emailTaken = async (email, exceptId) =>
  email && (await Company.findOne({ email, ...(exceptId && { _id: { $ne: exceptId } }) }));

/*
@desc:      List every company, with how many jobs each has
@route:     GET /api/companies
@access:    Students and admins
*/
const getCompanies = asyncHandler(async (req, res) => {
  const [companies, counts] = await Promise.all([
    Company.find().sort({ name: 1 }).lean(),
    Job.aggregate([{ $group: { _id: "$company", jobs: { $sum: 1 } } }]),
  ]);
  const jobsOf = Object.fromEntries(counts.map(({ _id, jobs }) => [String(_id), jobs]));
  res.status(200).json(
    companies.map(({ logoPath, ...company }) => ({ ...company, jobCount: jobsOf[String(company._id)] || 0 }))
  );
});

/*
@desc:      Create a company
@route:     POST /api/company/
@access:    Admin
@tested:    Not tested
*/
const createCompany = asyncHandler(async (req, res) => {
  const fields = companyFields(req.body, res);
  if (await emailTaken(fields.email)) {
    res.status(400);
    throw new Error("A company with this email is already registered");
  }
  const company = await Company.create(fields);

  if (company) {
    return res.status(201).json(company._id);
  }
});

/*
@desc:      Get a company
@route:     GET /api/companies/:id
@access:    Private
@tested:    Not tested
*/
const getCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);

  if (company) {
    return res.status(200).json(company);
  } else {
    res.status(400);
    throw new Error("Company not found with given id");
  }
});

/*
  @desc:      Update a company
  @route:     PATCH /api/companies/:id
  @access:    Admin
  @tested:    Not tested
  */
const updateCompany = asyncHandler(async (req, res) => {
  const updates = companyFields(req.body, res, { partial: true });
  if (await emailTaken(updates.email, req.params.id)) {
    res.status(400);
    throw new Error("Another company already uses this email");
  }
  const company = await Company.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (company) {
    const { logoPath, ...saved } = company.toObject();
    return res.status(200).json(saved);
  } else {
    res.status(404);
    throw new Error("Company not found with given id");
  }
});

/*
  @desc:      Delete a company
  @route:     DEL /api/companies/:id
  @access:    Admin
  @tested:    Not tested
  */
const deleteCompany = asyncHandler(async (req, res) => {
  const jobs = await Job.countDocuments({ company: req.params.id });
  if (jobs > 0) {
    res.status(400);
    throw new Error(`This company has ${jobs} job${jobs === 1 ? "" : "s"}. Delete those first.`);
  }
  const company = await Company.findByIdAndDelete(req.params.id);
  if (company?.logoPath) await fs.promises.rm(path.join(LOGO_DIR, path.basename(company.logoPath)), { force: true });

  if (company) {
    return res.sendStatus(200);
  } else {
    res.status(400);
    throw new Error("Company not found with given id");
  }
});
/*
@desc:      Upload a company's logo, and show it
@route:     POST /api/companies/:id/logo (admin), GET /api/companies/:id/logo (anyone:
            logos show on the home page and in job lists)
*/
const postCompanyLogo = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company || !req.file) {
    if (req.file) await fs.promises.rm(req.file.path, { force: true });
    res.status(company ? 400 : 404);
    throw new Error(company ? "Choose a logo to upload" : "Company not found");
  }
  const saved = path.basename(req.file.path);
  if (company.logoPath && company.logoPath !== saved) {
    await fs.promises.rm(path.join(LOGO_DIR, path.basename(company.logoPath)), { force: true });
  }
  company.logoPath = saved;
  // The version makes browsers fetch the new logo instead of a cached one
  company.logo = `/api/companies/${company._id}/logo?v=${Date.now()}`;
  await company.save();
  res.status(201).json({ logo: company.logo });
});

const getCompanyLogo = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company?.logoPath) {
    res.status(404);
    throw new Error("No logo uploaded");
  }
  res.set("Cache-Control", "public, max-age=86400");
  res.set("X-Content-Type-Options", "nosniff");
  res.sendFile(path.join(LOGO_DIR, path.basename(company.logoPath)));
});

export { getCompanies, createCompany, getCompany, updateCompany, deleteCompany, postCompanyLogo, getCompanyLogo };

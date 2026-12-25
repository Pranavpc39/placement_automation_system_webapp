// AsyncHandler handles express async code without need to use the try catch method
import { requireSelfOrAdmin, actingStudentId } from "../utils/access.js";
import asyncHandler from "express-async-handler";
import path from 'path'
import fs from 'fs';
import { fileURLToPath } from 'url';
import Student from "../models/studentModels/studentModel.js";
import generateToken from "../utils/generateToken.js";
import JobApplication from "../models/jobApplicationModel.js";
import Job from "../models/jobModel.js";
import StudentPersonalDetails from "../models/studentModels/studentPersonalDetails.js";
import StudentAddressDetails from "../models/studentModels/studentAddressDetails.js";
import StudentAcademicDetails from "../models/studentModels/studentAcademicDetails.js";

/*
@desc:      Auth the guest and get token
@route:     POST /api/student/login
@access:    Public
*/
const loginStudent = asyncHandler(async (req, res) => {
  const { email, password, token } = req.body;
  if(token) {
    let studentId;
    try {
      studentId = await Student.matchToken(token);
    } catch (error) {
      res.status(401);
      throw new Error("Invalid or expired token");
    }
    const student = await Student.findById(studentId);
    if (!student) {
      res.status(401);
      throw new Error("Student not found for this token");
    }
    await Student.populate(student, { path: "academicDetails" });
    await Student.populate(student, { path: "jobApplications" });
    if (student.jobApplications) {
      for (const jobApplication of student.jobApplications) {
        await JobApplication.populate(jobApplication, {
          path: "job",
          select: "company jobRole testDay jobDescription jobLocation",
        });
        await Job.populate(jobApplication.job, { path: "company" });
      }
    }
    return res.status(200).json({
      student,
      token: generateToken(student._id),
    });
  }
  else if(email && password) {
    const student = await Student.findOne({ email });
    if (student) {
      const passwordMatched = await student.matchPassword(password);
      if (passwordMatched) {
        await Student.populate(student, { path: "academicDetails" });
        await Student.populate(student, { path: "jobApplications" });
        if (student.jobApplications) {
          for (const jobApplication of student.jobApplications) {
            await JobApplication.populate(jobApplication, {
              path: "job",
              select: "company jobRole testDay jobDescription jobLocation",
            });
            await Job.populate(jobApplication.job, { path: "company" });
          }
        }
        return res.status(200).json({
          student,
          token: generateToken(student._id),
        });
      } else {
        res.status(401);
        throw new Error("Invalid email or password");
      }
    } else {
      res.status(401);
      throw new Error("Invalid email or password");
    }
  }
});

/*
@desc:      Auth the guest and get token
@route:     POST /api/students/
@access:    Admin
@tested:    Working: 11 Feb 11:43
*/
const createStudent = asyncHandler(async (req, res) => {
  const student = req.body;
  const success = await Student.create(student);
  if (success) {
    res.status(201).json(success);
  } else {
    res.status(401);
    throw new Error("Invalid email or password");
  }
});

/*
@desc:      Get student profile
@route:     GET /api/students/:id
@access:    Private
@tested:    Working: 11 Feb 18:25
*/
const getStudent = asyncHandler(async (req, res) => {
  requireSelfOrAdmin(req, res, req.params.id);
  const student = await Student.findById(req.params.id).select("-password");
  if (student) {
    await Student.populate(student, { path: "academicDetails" });
    await Student.populate(student, { path: "addressDetails" });
    await Student.populate(student, { path: "personalDetails" });
    await Student.populate(student, { path: "jobApplications" });
    if (student.jobApplications) {
      for (const jobApplication of student.jobApplications) {
        await JobApplication.populate(jobApplication, {
          path: "job",
          select: "company jobRole testDay jobDescription jobLocation",
        });
        await Job.populate(jobApplication.job, { path: "company" });
      }
    }
    return res.status(200).json(student);
  } else {
    res.status(404);
    throw new Error("Student does not exist");
  }
});

/*
@desc:      Get student profile
@route:     GET /api/students/:id/jobApplications
@access:    Private
@tested:    Working: 11 Feb 18:25
*/
const getStudentJobApplications = asyncHandler(async (req, res) => {
  requireSelfOrAdmin(req, res, req.params.id);
  const student = await Student.findById(req.params.id).select("name id");
  if (student) {
    await Student.populate(student, { path: "jobApplications" });
    if (student.jobApplications) {
      for (const jobApplication of student.jobApplications) {
        await JobApplication.populate(jobApplication, {
          path: "job",
          select: "company jobRole testDay jobDescription jobLocation compensation",
        });
        await Job.populate(jobApplication.job, { path: "company" });
      }
    }
    return res.status(200).json(student);
  } else {
    res.status(404);
    throw new Error("Student does not exist");
  }
});

// /*
// @desc:      Update user profile
// @route:     PUT /api/users/profile
// @access:    Private
// */
// const updateUserProfile = asyncHandler(async (req, res) => {
//   const user = await User.findById(req.user._id);
//   if (user) {
//     user.name = req.body.name || user.name;
//     user.email = req.body.email || user.email;
//     if (req.body.password) {
//       user.password = req.body.password;
//     }

//     const updatedUser = await user.save();
//     res.json({
//       _id: updatedUser._id,
//       name: updatedUser.name,
//       email: updatedUser.email,
//       isAdmin: updatedUser.isAdmin,
//       token: generateToken(updatedUser._id),
//     });
//   } else {
//     res.status(404);
//     throw new Error("Invalid email or password");
//   }
// });

/*
@desc:      Get all students
@route:     GET /api/students/
@access:    Private
@tested:    Working: 11 Feb 18:25
*/
const getAllStudents = asyncHandler(async (req, res) => {
  const students = await Student.find().select("-password");
  if (students) {
    return res.status(200).json(students);
  } else {
    res.status(404);
    throw new Error("No student exists in collection");
  }
});

/*
@desc:      Upload resume
@route:     POST /api/students/resume
@access:    Private
@tested:    Working 24 Feb 00:59
*/
const postResume = asyncHandler(async (req, res) => {
  // A student uploads their own resume; an admin names the student
  const studentId = actingStudentId(req, req.body.studentId);
  if (!studentId || !req.file) {
    res.status(400);
    throw new Error("Choose a PDF resume to upload");
  }
  const filePath = req.file.path;
  const replaceFilePath = String.raw`${filePath}`.split('\\').join('/');
  // Resumes are private: this API address sends the file to its owner or an admin
  const address = `/api/students/${studentId}/resume`;
  await Student.findByIdAndUpdate(studentId, {
    resume: address,
    internalResumeFolderPath: replaceFilePath
  });
  res.status(201).send(replaceFilePath);
});

/*
@desc:      Get resume
@route:     POST /api/students/:id/resume
@access:    Private
@tested:    Working 24 Feb 00:59
*/
const getResume = asyncHandler(async (req, res) => {
  requireSelfOrAdmin(req, res, req.params.id);
  const student = await Student.findById(req.params.id);
  if (!student || !student.internalResumeFolderPath) {
    res.status(404);
    throw new Error("No resume uploaded");
  }
  // Saved paths are relative to the backend folder, e.g. uploads/resumes/x.pdf
  const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
  const resumesDir = path.join(backendDir, "uploads", "resumes");
  const filePath = path.resolve(backendDir, student.internalResumeFolderPath);
  if (!filePath.startsWith(resumesDir + path.sep)) {
    res.status(404);
    throw new Error("No resume uploaded");
  }
  res.sendFile(filePath);
});

/*
@desc:      An admin saves changes to an approved student's details
@route:     PATCH /api/students/:id
@access:    Admin
The body has the same shape as the new-student form (see guestModel.js); it
is split here into the four records a student's details are kept in.
*/
const pick = (body, keys) =>
  Object.fromEntries(keys.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));

const updateStudent = asyncHandler(async (req, res) => {
  const owner = req.params.id;
  const body = req.body || {};
  const student = await Student.findById(owner);
  if (!student) {
    res.status(404);
    throw new Error("Student does not exist");
  }

  const toAddress = (place) => {
    if (!place) return undefined;
    const { flatNumber, ...rest } = place;
    return { ...rest, flatNo: flatNumber };
  };
  const studentFields = pick(body, ["name", "mobileNumber", "currentYear", "division", "rollNumber", "gender"]);
  const personalFields = pick(body, ["alternateEmail", "dateOfBirth", "aadharNumber", "prnNumber"]);
  if (body.panNumber !== undefined) personalFields.pancardNumber = body.panNumber;
  const addressFields = {};
  if (body.permanentAddress) addressFields.permanentAddress = toAddress(body.permanentAddress);
  if (body.temporaryAddress) addressFields.temporaryAddress = toAddress(body.temporaryAddress);
  const academicFields = pick(body, [
    "branch", "higherSecondayEducation", "thirdYearCompleted", "tenth", "twelth", "diploma",
    "firstYear", "secondYear", "thirdYear", "fourthYear",
  ]);

  const options = { runValidators: true, new: true };
  try {
    if (Object.keys(studentFields).length) await Student.findByIdAndUpdate(owner, studentFields, options);
    if (Object.keys(personalFields).length)
      await StudentPersonalDetails.findOneAndUpdate({ owner }, personalFields, { ...options, upsert: true });
    if (Object.keys(addressFields).length)
      await StudentAddressDetails.findOneAndUpdate({ owner }, addressFields, { ...options, upsert: true });
    if (Object.keys(academicFields).length)
      await StudentAcademicDetails.findOneAndUpdate({ owner }, academicFields, options);
  } catch (err) {
    res.status(400);
    if (err.code === 11000) throw new Error("Another student already uses this mobile number");
    throw new Error(err.message);
  }
  return res.sendStatus(204);
});

/*
@desc:      Upload a profile photo, and send it back to its student or an admin
@route:     POST and GET /api/students/:id/photo
@access:    The student themself, or an admin
*/
// Runs before the upload, so nobody can write a photo for someone else
const canUsePhoto = (req, res, next) => {
  try {
    requireSelfOrAdmin(req, res, req.params.id);
    next();
  } catch (err) {
    next(err);
  }
};

const backendDir = () => path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const postProfilePhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Choose a photo to upload");
  }
  const student = await Student.findById(req.params.id);
  if (!student) {
    res.status(404);
    throw new Error("Student does not exist");
  }
  const savedPath = req.file.path.split("\\").join("/");
  // A photo of another type replaces the old file
  if (student.profilePhotoPath && student.profilePhotoPath !== savedPath) {
    await fs.promises.rm(path.resolve(backendDir(), student.profilePhotoPath), { force: true });
  }
  student.profilePhotoPath = savedPath;
  await student.save({ validateBeforeSave: false });
  return res.status(201).json({ profilePhoto: true });
});

const getProfilePhoto = asyncHandler(async (req, res) => {
  requireSelfOrAdmin(req, res, req.params.id);
  const student = await Student.findById(req.params.id);
  const photosDir = path.join(backendDir(), "uploads", "profilePhoto");
  const filePath = student?.profilePhotoPath && path.resolve(backendDir(), student.profilePhotoPath);
  if (!filePath || !filePath.startsWith(photosDir + path.sep)) {
    res.status(404);
    throw new Error("No profile photo");
  }
  res.set("Cache-Control", "private, no-cache");
  res.sendFile(filePath);
});

export { canUsePhoto, postProfilePhoto, getProfilePhoto, updateStudent, loginStudent, createStudent, getStudent, getAllStudents, getStudentJobApplications, postResume, getResume };

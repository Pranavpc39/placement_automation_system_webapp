// AsyncHandler handles express async code without need to use the try catch method
import asyncHandler from "express-async-handler";
import path from 'path'
import { fileURLToPath } from 'url';
import Student from "../models/studentModels/studentModel.js";
import generateToken from "../utils/generateToken.js";
import JobApplication from "../models/jobApplicationModel.js";
import Job from "../models/jobModel.js";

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
  console.log(req.body);
  console.log('req file path', req.file)
  console.log("*".repeat(33));
  const filePath = req.file.path;
  const replaceFilePath = String.raw`${filePath}`.split('\\').join('/');
  const address = `http://${
    process.env.NODE_ENV === "development"
      ? process.env.DEV_URL
      : process.env.PROD_URL
  }:${process.env.PORT}/${replaceFilePath}`;
  await Student.findByIdAndUpdate(req.body.studentId, {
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
  console.log("executing get resume");
  const student = await Student.findByIdAndUpdate(req.params.id);
  const resumeFilePath = student.internalResumeFolderPath
  const currentFilePath = fileURLToPath(import.meta.url);
  const currentDirPath = path.dirname(currentFilePath);
  console.log("dirname", currentDirPath);
  path.dir
  const joinedPath = path.join(currentDirPath, resumeFilePath)
  console.log({resumeFilePath, joinedPath});
  res.sendFile(resumeFilePath);
});

export { loginStudent, createStudent, getStudent, getAllStudents, getStudentJobApplications, postResume, getResume };

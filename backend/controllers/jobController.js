// AsyncHandler handles express async code without need to use the try catch method
import { isDreamJob } from "../utils/dreamJob.js";
import asyncHandler from "express-async-handler";
import Company from "../models/companyModel.js";
import Job from "../models/jobModel.js";
import Student from "../models/studentModels/studentModel.js";
import PlacedStudent from "../models/placedStudentsModel.js";
import Event from "../models/eventModel.js";

/*
@desc:      Create a job
@route:     POST /api/jobs/
@access:    Admin
@tested:    Not tested
*/
const createJob = asyncHandler(async (req, res) => {
  // const companyExists = await Company.findOne({ name: req.body.company });
  // if (!companyExists) {
  //   res.status(400);
  //   throw new Error("Given company does not exist! Register the company first");
  // }
  const body = req.body;
  const job = await Job.create(body);
  if (job) {
    return res.sendStatus(201);
  } else {
  }
});

/*
@desc:      Get a job
@route:     GET /api/jobs/:id
@access:    Private
@tested:    Working
*/
const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  await Job.populate(job, { path: "company" });

  if (job) {
    return res.status(200).json(job);
  } else {
    res.status(400);
    throw new Error("Job not found with given id");
  }
});

/*
@desc:      Update a job
@route:     PATCH /api/jobs/:id
@access:    Admin
@tested:    Not tested
*/
const updateJob = asyncHandler(async (req, res) => {
  const updates = req.body;
  const job = await Job.findByIdAndUpdate(req.params.id, updates);

  if (job) {
    return res.sendStatus(200);
  } else {
    res.status(400);
    throw new Error("Job not found with given id");
  }
});

/*
@desc:      Delete a job
@route:     DEL /api/jobs/:id
@access:    Admin
@tested:    Not tested
*/
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndDelete(req.params.id);

  if (job) {
    return res.sendStatus(200);
  } else {
    res.status(400);
    throw new Error("Job not found with given id");
  }
});

/*
@desc:      Get all jobs
@route:     GET /api/jobs/
@access:    Private
@tested:    Working
*/
const getJobs = asyncHandler(async (req, res) => {
  const activeJobs = req.query.active;
  let filter = {};

  // Filter for active jobs
  if (activeJobs) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    filter = {
      testDay: { $gte: today },
    };
  }
  const jobs = await Job.find(filter);
  await Job.populate(jobs, { path: "company" });

  if (jobs) {
    return res.status(200).json(jobs);
  } else {
    res.status(400);
    throw new Error("No jobs exist in collection");
  }
});

/*
@desc:      Add placed student
@route:     POST /api/jobs/:jobId/placed/
@access:    Admin
@tested:    Working
*/
const addPlacedStudents = asyncHandler(async (req, res) => {
  const jobId = req.params.id;
  let placedStudentsIds = req.body.placedStudents;

  const job = await Job.findById(jobId);
  await Job.populate(job, { path: "company" });

  if (!job) {
    throw new Error("No such job found");
  }

  const updates = [];
  // Iterating over the ids of students passed in the request body
  for (const placedStudentsId of placedStudentsIds) {
    // Getting the document
    const placedStudent = await Student.findById(placedStudentsId);

    // Checking if the student exists
    if (!placedStudent) {
      throw new Error(`Student does not exist ${placedStudentsId}`);
    }

    // Checking if the student is placed in dream OR if jobRole is not dream then whether he is placed
    if (
      placedStudent.isPlacedDream ||
      (!isDreamJob(job) && placedStudent.isPlaced)
    ) {
      throw new Error(
        `Student already placed ${placedStudent.email} at ${placedStudent.companyPlaced}`
      );
    }
    let update = {
      compensation: job.compensation,
      jobRole: job.jobRole,
      companyPlaced: job.company.name,
    };
    if (isDreamJob(job)) {
      update.isPlacedDream = true;
    }
    update.isPlaced = true;
    updates.push(update);
  }

  for (let idx = 0; idx < placedStudentsIds.length; ++idx) {
    await Student.findByIdAndUpdate(placedStudentsIds[idx], updates[idx]);
  }

  const docsToBeAdded = placedStudentsIds.map((stdntId) => ({
    job: jobId,
    student: stdntId,
  }));

  const placedStudentsDoc = await PlacedStudent.insertMany(docsToBeAdded);

  if (placedStudentsDoc) {
    return res.status(201).json(placedStudentsDoc);
  } else {
    res.status(400);
    throw new Error("Something went wrong in add placed students");
  }
});

/*
@desc:      Add placed student
@route:     GET /api/jobs/:jobId/placed/
@access:    Admin
@tested:    Working
*/
const getPlacedStudents = asyncHandler(async (req, res) => {
  const jobId = req.params.id;

  const jobDoc = await Job.findById(jobId);
  if (!jobDoc) {
    res.status(400);
    throw new Error("No such job found");
  }

  const placedStudents = await PlacedStudent.find({ job: jobId });
  await PlacedStudent.populate(placedStudents, { path: "job" });
  await PlacedStudent.populate(placedStudents, { path: "student" });

  return res.status(200).json(placedStudents);
});

/*
@desc:      Add placed student
@route:     PATCH /api/jobs/:jobId/placed/
@access:    Admin
@tested:    Working
*/
const deletePlacedStudents = asyncHandler(async (req, res) => {
  const jobId = req.params.id;

  const job = await Job.findById(jobId);
  await Job.populate(job, { path: "company" });

  if (!job) {
    res.status(400);
    throw new Error("No such job found");
  }

  let placedStudentsIds = req.body.placedStudents;

  // Iterating over the ids of students passed in the request body
  for (const placedStudentsId of placedStudentsIds) {
    // Getting the document
    const placedStudent = await Student.findById(placedStudentsId);

    // Checking if the student exists
    if (!placedStudent) {
      throw new Error(`Student does not exist ${placedStudentsId}`);
    }

    await PlacedStudent.findOneAndDelete({student: placedStudentsId, job: jobId})

    if (isDreamJob(job)) {
      const prevPlacement = await PlacedStudent.find({
        student: placedStudentsId,
      });

      // Need to handle a special case where
      // The current job where s/he is placed is Dream role
      // And previously he was placed in a non-dream role
      // Now the student needs to be updated to previous
      // 1. company
      // 2. jobRole
      // 3. compensation
      // 4. isPlaced: true
      if (prevPlacement) {
        PlacedStudent.populate(prevPlacement, { path: "job" });
        Job.populate(prevPlacement.job, { path: "company" });
        await Student.findByIdAndUpdate(placedStudentsId, {
          compensation: prevPlacement.job.compensation,
          companyPlaced: prevPlacement.job.company.name,
          jobRole: prevPlacement.job.jobRole,
          isPlaced: true
        });
      }
    }
    else {
      await Student.findByIdAndUpdate(placedStudentsId, {
        compensation: 0,
        companyPlaced: "",
        jobRole: "",
        isPlaced: false
      })
    }
  }

  return res.status(200).json(placedStudentsIds);
});

export {
  createJob,
  getJob,
  updateJob,
  deleteJob,
  getJobs,
  addPlacedStudents,
  getPlacedStudents,
  deletePlacedStudents
};

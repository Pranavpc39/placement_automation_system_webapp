// AsyncHandler handles express async code without need to use the try catch method
import { actingStudentId } from "../utils/access.js";
import { isDreamJob } from "../utils/dreamJob.js";
import PlacedStudent from "../models/placedStudentsModel.js";
import asyncHandler from "express-async-handler";
import Company from "../models/companyModel.js";
import Job from "../models/jobModel.js";
import Student from "../models/studentModels/studentModel.js";
import StudentAcademicDetails from "../models/studentModels/studentAcademicDetails.js";
import JobApplication from "../models/jobApplicationModel.js";

/*
@desc:      Create a job application
@route:     POST /api/jobApplications/
@access:    Private
@tested:    Working
*/
const createJobApplication = asyncHandler(async (req, res) => {
  // Students apply as themselves; an admin may apply on a student's behalf
  const studentId = actingStudentId(req, req.body.studentId);
  const jobId = req.body.jobId;
  const studentAcademicDetails = await StudentAcademicDetails.findOne({
    owner: studentId,
  });
  const student = await Student.findById(studentId)
  const job = await Job.findById(jobId);
  if (!studentAcademicDetails || !job || !student) {
    res.status(400);
    throw new Error("Student or job does not exist");
  }

  const alreadyApplied = await JobApplication.findOne({job: jobId, student: studentId});
  if(alreadyApplied) {
    return res.sendStatus(200);
  }

  // Applications close once the visit day is over
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (job.testDay && new Date(job.testDay) < today) {
    res.status(400);
    throw new Error("Applications for this job are closed");
  }

  // Salaries are saved in LPA. A placed student may still apply to a dream job
  // (20 LPA or more); a student placed in a dream job may not apply again
  let eligibile = !student.isPlacedDream && !(!isDreamJob(job) && student.isPlaced)

  if(!eligibile) {
    res.status(400);
    throw new Error("Student already placed");
  }

  eligibile =
    eligibile &&
    studentAcademicDetails.tenthPercentage >= job.eligibility.tenth &&
    studentAcademicDetails.twelthPercentage >= job.eligibility.twelth &&
    studentAcademicDetails.cgpa >= job.eligibility.cgpa;

  eligibile =
    eligibile &&
    job.eligibility.activeBacklogsAllowed >=
      studentAcademicDetails.activeBacklogs;

  eligibile =
    eligibile &&
    job.eligibility.passiveBacklogsAllowed >=
      studentAcademicDetails.passiveBacklogs;

  // Checks for yeardown eligibility
  eligibile =
    eligibile &&
    !(!job.eligibility.yeardownAllowed && studentAcademicDetails.yeardown);

  // Checking whether the company allows the student of a branch
  if (
    job.eligibility.branchesAllowed &&
    job.eligibility.branchesAllowed.length > 0
  ) {
    eligibile =
      eligibile &&
      job.eligibility.branchesAllowed.includes(studentAcademicDetails.branch);
  }

  if (eligibile) {
    const jobApplication = await JobApplication.create({
      student: studentId,
      job: jobId,
    });
    if (jobApplication) {
      res.sendStatus(201);
    }
  } else {
    res.status(400);
    throw new Error("Student not eligbile for the job");
  }
});

/*
@desc:      Get all jobApplications for a jobId
@route:     GET /api/jobapplications/:id
@access:    Private
@tested:    Working
*/
const getJobApplicationsForAJobId = asyncHandler(async (req, res) => {
  // Getting job id
  const jobId = req.params.id;

  // Getting all job application for a particula job role
  const jobApplications = await JobApplication.find({ job: jobId });

  // Adding student details to the student field
  await JobApplication.populate(jobApplications, { path: "student" });

  // Now adding academic details to all the students who have applied for this job
  // Need to use Promise.all to capture all the data that map returns
  // Reason to add this as the function inside map is async
  const jobApplicationsWithAcademicDetails = await Promise.all(
    jobApplications.map(async (jobApplication) => {
      await Student.populate(jobApplication.student, {
        path: "academicDetails",
      });
      return jobApplication;
    })
  );

  if (jobApplications) {
    return res.status(200).json(jobApplicationsWithAcademicDetails);
  } else {
    res.status(400);
    throw new Error("Job application not found with given id");
  }
});

/*
@desc:      Update a jobApplication
@route:     PATCH /api/jobapplications/:id
@access:    Admin
@tested:    Not tested
*/
const updateJobApplication = asyncHandler(async (req, res) => {
  const updates = req.body;
  const jobApplication = await JobApplication.findByIdAndUpdate(
    req.params.id,
    updates
  );

  if (jobApplication) {
    return res.sendStatus(200);
  } else {
    res.status(400);
    throw new Error("Job application not found with given id");
  }
});

/*
@desc:      Delete a jobApplication
@route:     DEL /api/jobapplications/:id
@access:    Private
@tested:    Not tested
*/
const deleteJobApplication = asyncHandler(async (req, res) => {
  const jobApplication = await JobApplication.findByIdAndDelete(req.params.id);

  if (jobApplication) {
    return res.sendStatus(200);
  } else {
    res.status(400);
    throw new Error("Job applicationnot found with given id");
  }
});

/*
@desc:      A student withdraws their own application for a job
@route:     DELETE /api/jobapplications/job/:jobId
@access:    Student (an admin names the student with ?studentId=)
*/
const withdrawJobApplication = asyncHandler(async (req, res) => {
  const studentId = actingStudentId(req, req.query.studentId);
  const jobId = req.params.jobId;
  const job = await Job.findById(jobId);
  if (!studentId || !job) {
    res.status(404);
    throw new Error("Application not found");
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (job.testDay && new Date(job.testDay) < today) {
    res.status(400);
    throw new Error("The visit is over, so this application can't be withdrawn");
  }
  if (await PlacedStudent.findOne({ student: studentId, job: jobId })) {
    res.status(400);
    throw new Error("You are placed through this job, so the application can't be withdrawn");
  }
  const removed = await JobApplication.deleteMany({ student: studentId, job: jobId });
  if (removed.deletedCount === 0) {
    res.status(404);
    throw new Error("Application not found");
  }
  return res.sendStatus(204);
});

// Incomplete 17-FEB 23:26
const getAllApplicationsForStudent = async (studentId) => {
  try {
    const student = await Student.findById(studentId);
    if (!student) {
      return { success: false, data: "No student found with given ID" };
    }
    await student.populate("jobApplications");
    return { success: true, data: student.jobApplications };
  } catch (error) {
    return { success: false, data: error };
  }
};
// Incomplete 17-FEB 23:26
const getAllApplicationsForCompany = async (companyId) => {
  try {
    const company = await Company.findById(companyId);
    if (!company) {
      return { success: false, data: "No company found with given ID" };
    }
    await company.populate("jobOpenings");
    return { success: true, data: student.jobApplications };
  } catch (error) {
    return { success: false, data: error };
  }
};
/*
@desc:          Get all jobApplication for a student
@route:         GET /api/jobapplications
@access:        Private
@queryParams:   Get all applications for a student: 
                  ?studentid={id} :   getAllApplicationsForStudent
                  ?companyid={id} :   getAllApplicationsForCompany

@tested:        Not tested
*/

// Incomplete 17-FEB 23:26
const getJobApplicationByQuery = asyncHandler(async (req, res) => {
  const jobApplication = await JobApplication.findById(req.params.id);

  if (jobApplication) {
    return res.status(200).json(jobApplication);
  } else {
    res.status(400);
    throw new Error("Job application not found with given id");
  }
});
export {
  withdrawJobApplication,
  createJobApplication,
  getJobApplicationsForAJobId,
  updateJobApplication,
  deleteJobApplication,
};

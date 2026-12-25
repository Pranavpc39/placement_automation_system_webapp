// AsyncHandler handles express async code without need to use the try catch method
import { actingStudentId } from "../utils/access.js";
import asyncHandler from "express-async-handler";
import StudentQuery from "../models/studentQueryModel.js";
import Student from "../models/studentModels/studentModel.js";

/*
@desc:      Create a student query
@route:     POST /api/query/
@access:    Student
@tested:    Working
*/
const createQuery = asyncHandler(async (req, res) => {
  const title = req.body.title && req.body.title.trim();
  const description = req.body.description && req.body.description.trim();
  // Students ask as themselves; an admin may ask for a student
  const studentId = actingStudentId(req, req.body.studentId);
  if(!title || !description) {
    res.status(400);
    throw new Error("Title and description can not be empty")
  }
  if (studentId) {
    const student = await Student.findById(studentId);
    if (student) {
      const queryObj = {
        title,
        description,
        student: studentId,
      };
      const query = await StudentQuery.create(queryObj);
      return res.status(201).send(query);
    }
    else {
      res.status(400);
      throw new Error(`Student does not exist ${studentId}`)
    }
  }
  res.status(400);
  throw new Error("Say which student the question is for");
});

/*
@desc:      Create a student query
@route:     POST /api/query/
@access:    Student
@tested:    Working
*/
const getQueries = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.student) {
    // Students only ever see their own questions
    filter = { student: req.student._id };
  } else if (req.query.studentId) {
    filter = { student: req.query.studentId };
  }
  let found = StudentQuery.find(filter).sort({updatedAt: "desc"});
  // Admins see who asked
  if (req.admin) found = found.populate("student", "name collegeRegistrationNumber email");
  const queries = await found;
  return res.status(200).json(queries);
});

/*
@desc:      Update a student query progress by admim
@route:     PATCH /api/query/:queryId
@access:    Admin
@tested:    Not tested
*/
const QUERY_STATUSES = ["Open", "In-progress", "Closed"];

// Admins change a question's progress, its reply, or both
const updateQueryProgress = asyncHandler(async (req, res) => {
  const queryId = req.params.id;
  const update = {};
  if (req.body.progressStatus !== undefined) {
    if (!QUERY_STATUSES.includes(req.body.progressStatus)) {
      res.status(400);
      throw new Error(`Progress must be one of ${QUERY_STATUSES.join(", ")}`);
    }
    update.progressStatus = req.body.progressStatus;
  }
  if (req.body.reply !== undefined) {
    update.reply = String(req.body.reply).trim();
  }
  if (Object.keys(update).length === 0) {
    res.status(400);
    throw new Error("Nothing to change");
  }
  const queryDoc = await StudentQuery.findByIdAndUpdate(queryId, update, { new: true });
  if (!queryDoc) {
    res.status(404);
    throw new Error("Question not found");
  }
  return res.status(200).json(queryDoc);
});

/*
@desc:      Update a student query progress by admim
@route:     PATCH /api/query/:queryId
@access:    Admin
@tested:    Not tested
*/
const deleteQuery = asyncHandler(async (req, res) => {
  const queryId = req.params.id;
  const deleted = await StudentQuery.findByIdAndDelete(queryId);
  if (deleted) {
    return res.status(200).json(deleted);
  }
});

export { createQuery, getQueries, updateQueryProgress, deleteQuery };

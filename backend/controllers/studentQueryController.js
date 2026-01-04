// AsyncHandler handles express async code without need to use the try catch method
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
  const studentId = req.body.studentId;
  if(!title || !description) {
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
      console.log(queryObj);
      const query = await StudentQuery.create(queryObj);
      return res.status(201).send(query);
    }
    else {
      throw new Error(`Student does not exist ${studentId}`)
    }
  }
});

/*
@desc:      Create a student query
@route:     POST /api/query/
@access:    Student
@tested:    Working
*/
const getQueries = asyncHandler(async (req, res) => {
  let filter = {};
  if(req.query.studentId) {
    filter = { student: req.query.studentId };
  }
  const queries = await StudentQuery.find(filter).sort({updatedAt: "desc"});
  return res.status(200).json(queries);
});

/*
@desc:      Update a student query progress by admim
@route:     PATCH /api/query/:queryId
@access:    Admin
@tested:    Not tested
*/
const updateQueryProgress = asyncHandler(async (req, res) => {
  const queryId = req.params.id;
  const progressStatus = req.body.progressStatus;
  const queryDoc = await StudentQuery.findByIdAndUpdate(queryId, {
    progressStatus: progressStatus,
  });

  if (queryDoc) {
    return res.status(200).json(queryDoc);
  }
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

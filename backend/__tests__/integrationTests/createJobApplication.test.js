import request from ('supertest');
import server from "../../server.js"
import mongoose from "mongoose";
import Student from "../models/studentModel.js"
import Job from "../models/jobModel.js"
const StudentAcademicDetails = require("../models/studentAcademicDetailsModel");
const JobApplication = require("../models/jobApplicationModel");

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Student = require('../models/student');
const Job = require('../models/job');
const StudentAcademicDetails = require('../models/studentAcademicDetails');
const JobApplication = require('../models/jobApplication');


describe('POST /api/jobApplications', () => {
  let mongoServer;
  let student;
  let job;
  let studentAcademicDetails;

  beforeAll(async () => {
    mongoServer = new MongoMemoryServer();
    const mongoUri = await mongoServer.getUri();
    await mongoose.connect(mongoUri);
  });

  beforeEach(async () => {
    studentAcademicDetails = await StudentAcademicDetails.create({
      owner: mongoose.Types.ObjectId(),
      tenthPercentage: 80,
      twelthPercentage: 85,
      cgpa: 7.5,
      activeBacklogs: 0,
      passiveBacklogs: 1,
      yeardown: false,
      branch: 'CSE',
    });
    student = await Student.create({
      name: 'John Doe',
      email: 'john@example.com',
      isPlacedDream: false,
      isPlaced: false,
    });
    job = await Job.create({
      title: 'Software Engineer',
      compensation: 3000000,
      eligibility: {
        tenth: 70,
        twelth: 75,
        cgpa: 7.0,
        activeBacklogsAllowed: 2,
        passiveBacklogsAllowed: 1,
        yeardownAllowed: true,
        branchesAllowed: ['CSE', 'IT'],
      },
    });
  });

  afterEach(async () => {
    await StudentAcademicDetails.deleteMany();
    await Student.deleteMany();
    await Job.deleteMany();
    await JobApplication.deleteMany();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('should create a new job application', async () => {
    const res = await request(app)
      .post('/api/jobApplications')
      .send({
        studentId: student._id,
        jobId: job._id,
      })
      .expect(201);

    expect(res.body).toEqual({});
    const jobApplication = await JobApplication.findOne({ student: student._id, job: job._id });
    expect(jobApplication).not.toBeNull();
  });

  it('should return 200 if the student has already applied for the job', async () => {
    await JobApplication.create({ student: student._id, job: job._id });

    const res = await request(app)
      .post('/api/jobApplications')
      .send({
        studentId: student._id,
        jobId: job._id,
      })
      .expect(200);

    expect(res.body).toEqual({});
    const jobApplications = await JobApplication.find({ student: student._id, job: job._id });
    expect(jobApplications.length).toBe(1);
  });

  it('should return 400 if the student is not eligible for the job', async () => {
    job.eligibility.cgpa = 8.0;
    await job.save();

    const res = await request(app)
      .post('/api/jobApplications')
      .send({
        studentId: student._id,
        jobId: job._id,
      })
      .expect(400);

    expect(res.body).toEqual({ message: 'Student not eligible for the job' });
    const jobApplication = await JobApplication.findOne({ student })
  })
})

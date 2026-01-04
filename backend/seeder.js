import mongoose from "mongoose";
import dotenv from "dotenv";
import colors from "colors";
import guests from "./data/guestsData.js";

import connectDB from "./config/db.js";
import Guest from "./models/guestModel.js";
import Company from "./models/companyModel.js";
import Job from "./models/jobModel.js";
import JobApplication from "./models/jobApplicationModel.js";

import { readFile } from "fs/promises";
import Student from "./models/studentModels/studentModel.js";
import StudentAcademicDetails from "./models/studentModels/studentAcademicDetails.js";
import StudentAddressDetails from "./models/studentModels/studentAddressDetails.js";
import jobs from './data/jobsData.js'
import companies from './data/companyData.js'

import StudentPersonalDetails from "./models/studentModels/studentPersonalDetails.js";
import studentQueryData from "./data/studentQueryData.js";
import StudentQuery from "./models/studentQueryModel.js";



dotenv.config();

connectDB();

const importGuests = async () => {
  try {
    await Guest.deleteMany();
    await Student.deleteMany();
    await StudentAcademicDetails.deleteMany();
    await StudentAddressDetails.deleteMany();
    await StudentPersonalDetails.deleteMany();

    for(const guest of guests) {
      if(!guest.password) {
        console.log("guest.email", guest.email);
      }
    }
    const createdGuests = await Guest.insertMany(guests);

    console.log("Guests imported!".green.inverse);
    process.exit();
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
};

const deleteGuests = async () => {
  try {
    await Guest.deleteMany();
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
};

const importCompanies = async () => {
  try {
    await Company.deleteMany();
    const createdCompanies = await Company.insertMany(companies);

    console.log("Companies imported!".green.inverse);
    process.exit();
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
};

const importJobs = async () => {
  try {
    await Company.deleteMany();
    await Job.deleteMany();
    for(const company of companies) {
      const companyCreated = await Company.create(company);
      for(const job of jobs) {
        
        if(job.company === company.name) {
          const jobModified = job;
          delete jobModified.company
          const jobCreated = await Job.create({...jobModified, company: companyCreated.id})
        }
      }
    }
    console.log("Companies and jobs imported!".green.inverse);
    process.exit();
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
};

// const destroyData = async () => {
//   try {
//     await Order.deleteMany();
//     await User.deleteMany();
//     await Product.deleteMany();

//     console.log("Data desroyed!".red.inverse);
//     process.exit();
//   } catch (error) {
//     console.log(`Error ${error}`.red.inverse);
//     process.exit(1);
//   }
// };

const deleteStudentTables = async () => {
  try {
    await Student.deleteMany();
    await StudentAcademicDetails.deleteMany();
    await StudentPersonalDetails.deleteMany();
    await StudentAddressDetails.deleteMany();
    process.exit();
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
};

const applyForAStudent = async (studentEmail) => {
  try {
    const jobs = await Job.find();
    const student = await Student.findOne({email: studentEmail})
    console.log(student.id);
    for(const job of jobs) {
      await JobApplication.create({student: student.id, job: job._id})
    }
    console.log(`Student ${studentEmail} applied imported!`.green.inverse);
    process.exit();
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
}
const importQueries = async() => {
  try {
    const studentQueries = studentQueryData;
    await StudentQuery.insertMany(studentQueries)
    console.log(`Queries imported`.green.inverse);
    process.exit();
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
}

const resource = process.argv[2];
const studentEmailId = process.argv[3];
switch (resource) {
  case "companies":
    importCompanies();
    break;
  case "jobs":
    importJobs();
    break;
  case "guests":
    importGuests();
    break;
  case "deleteStudentTables":
    deleteStudentTables();
    break;
  case "applystudent":
    applyForAStudent(studentEmailId);
    break;
  case "queries":
    importQueries();
    break;
  default:
    break;
}
// if (process.argv[2] === "-d") {
//   destroyData();
// } else {
//   importData();
// }

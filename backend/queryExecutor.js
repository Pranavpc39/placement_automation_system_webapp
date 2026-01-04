import Job from "./models/jobModel.js";
import dotenv from "dotenv";
import colors from "colors";
import connectDB from "./config/db.js";

dotenv.config();
connectDB();

console.log("Running query executor");
const multiplyCompensation = async () => {
  try {
    const jobs = await Job.updateMany({}, {$mul: {compensation: 1000000}});
    console.log("Successfully updated compensation".green.inverse);
  } catch (error) {
    console.log(`Error ${error}`.red.inverse);
    process.exit(1);
  }
};

const resource = process.argv[2];
const operation = process.argv[3];
switch (resource) {
  case "compensation":
    switch (operation) {
      case "multiply":
        multiplyCompensation();
        break;
    }
    break;
  default:
    break;
}

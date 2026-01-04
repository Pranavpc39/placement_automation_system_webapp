import {
  createJobApplication,
  deleteJobApplication,
  getJobApplicationsForAJobId,
  updateJobApplication,
} from "../controllers/jobApplicationController.js";
import { protect as authAdmin } from "../middleware/authAdminMiddleware.js";
import { protect as authStudent } from "../middleware/authStudentMiddleware.js";
import express from 'express'

const router = express.Router();

router.route("/").post(authStudent, createJobApplication)
router
  .route("/:id")
  .get(authAdmin, getJobApplicationsForAJobId)

export default router;
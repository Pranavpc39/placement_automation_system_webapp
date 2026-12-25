import express from "express";
import {
  loginStudent,
  createStudent,
  getStudent,
  postResume,
  getAllStudents,
  getStudentJobApplications,
  getResume,
  updateStudent,
  canUsePhoto,
  postProfilePhoto,
  getProfilePhoto,
} from "../controllers/studentController.js";
import { protect as authStudent } from "../middleware/authStudentMiddleware.js";
import { protect as authAdmin } from "../middleware/authAdminMiddleware.js";
import { resumeUploader, profilePhotoUploader } from "../utils/fileUploader.js";
const router = express.Router();

// A refused upload (wrong type, too big) is the sender's mistake, so 400
const upload = (uploader, field) => (req, res, next) =>
  uploader.single(field)(req, res, (err) => {
    if (err) {
      res.status(400);
      if (err.code === "LIMIT_FILE_SIZE") err.message = "The file is too big";
      return next(err);
    }
    next();
  });

router.route("/").post(authAdmin, createStudent).get(authAdmin, getAllStudents);
router.post("/login", loginStudent);
router.route("/:id").get(authStudent, getStudent).patch(authAdmin, updateStudent);
router.route("/:id/jobApplications").get(authStudent, getStudentJobApplications)  
router
  .route("/resume")
  .post(authStudent, upload(resumeUploader, "resume"), postResume);
router.get("/:id/resume", authStudent, getResume)
router
  .route("/:id/photo")
  .post(authStudent, canUsePhoto, upload(profilePhotoUploader, "photo"), postProfilePhoto)
  .get(authStudent, getProfilePhoto);

export default router;

import express from "express";
import {
  getCompanies,
  createCompany,
  deleteCompany,
  getCompany,
  updateCompany,
  postCompanyLogo,
  getCompanyLogo,
} from "../controllers/companyController.js";
import { protect as authAdmin } from "../middleware/authAdminMiddleware.js";
import { protect as authStudent } from "../middleware/authStudentMiddleware.js";
import { companyLogoUploader } from "../utils/fileUploader.js";
const router = express.Router();

// A refused upload (wrong type, too big) is the sender's mistake, so 400
const uploadLogo = (req, res, next) =>
  companyLogoUploader.single("logo")(req, res, (err) => {
    if (err) {
      res.status(400);
      if (err.code === "LIMIT_FILE_SIZE") err.message = "The logo must be under 1 MB";
      return next(err);
    }
    next();
  });

router.route("/").get(authStudent, getCompanies).post(authAdmin, createCompany);
router
  .route("/:id")
  .get(authStudent, getCompany)
  .patch(authAdmin, updateCompany)
  .delete(authAdmin, deleteCompany);
router.route("/:id/logo").get(getCompanyLogo).post(authAdmin, uploadLogo, postCompanyLogo);

export default router;

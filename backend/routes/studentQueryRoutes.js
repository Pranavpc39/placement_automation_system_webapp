import express from "express";
import {
  createQuery,
  getQueries,
  updateQueryProgress,
  deleteQuery,
} from "../controllers/studentQueryController.js";
import { protect as authAdmin } from "../middleware/authAdminMiddleware.js";
import { protect as authStudent } from "../middleware/authStudentMiddleware.js";
const router = express.Router();

router.route("/").post(authStudent, createQuery).get(authStudent, getQueries)
router.route("/:id").patch(authAdmin, updateQueryProgress);
export default router;

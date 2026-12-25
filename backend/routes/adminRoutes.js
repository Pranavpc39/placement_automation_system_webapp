import express from "express";
import {
  loginAdmin,
  approveIndividualGuest,
  revertIndividualGuest,
  getGuestsDetails,
  getIndividualGuestDetails,
  getAdmins,
  createAdmin,
  deleteAdmin,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authAdminMiddleware.js";
const router = express.Router();

router.post("/login", loginAdmin);
router.get("/guestsDetails", protect, getGuestsDetails);
router
  .route("/guestsDetails/:id")
  .get(protect, getIndividualGuestDetails)
  .post(protect, approveIndividualGuest)
  .patch(protect, revertIndividualGuest);
router.patch("/approveGuest/:id", protect, approveIndividualGuest);
router.patch("/revertGuest/:id", protect, revertIndividualGuest);

router.route("/admins").get(protect, getAdmins).post(protect, createAdmin);
router.delete("/admins/:id", protect, deleteAdmin);

export default router;

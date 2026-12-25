import express from 'express';

import {
    createEvent,
    getEvent,
    updateEvent,
    deleteEvent
} from '../controllers/calendarController.js';

import { protect as authAdmin } from "../middleware/authAdminMiddleware.js";
import { protect as authStudent } from "../middleware/authStudentMiddleware.js";

const router = express.Router();

router.post("/",authAdmin,createEvent);

router
    .route("/")
    .get(authStudent,getEvent)

router.route("/:id").patch(authAdmin, updateEvent).delete(authAdmin, deleteEvent);
export default router;
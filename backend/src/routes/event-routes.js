import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent,
} from "../controllers/event-controller.js";
import { auth } from "../middleware/auth.js";

// app.js'te "/events" öneki verildi; buradaki yollar onun devamı
const router = Router();

router.get("/", getEvents);
router.get("/upcoming", getUpcomingEvents); // sabit adres /:id'den önce, yoksa "upcoming" id sanılır
router.get("/:id", getEventById);
// Okuma serbest; yazma (POST, PATCH, DELETE) token ister
router.post("/", auth, createEvent);
router.patch("/:id", auth, updateEvent);
router.delete("/:id", auth, deleteEvent);

export default router;

import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  listTasks, createTask, updateTask, deleteTask, completeTask,
  listNotes, createNote, updateNote, deleteNote,
  listGoals, createGoal, updateGoal, deleteGoal,
  listEvents
} from "../controllers/productivity.controller.js";

const router = Router();
router.use(authenticate);

router.get("/tasks", listTasks);
router.post("/tasks", createTask);
router.patch("/tasks/:id", updateTask);
router.post("/tasks/:id/complete", completeTask);
router.delete("/tasks/:id", deleteTask);

router.get("/notes", listNotes);
router.post("/notes", createNote);
router.patch("/notes/:id", updateNote);
router.delete("/notes/:id", deleteNote);

router.get("/goals", listGoals);
router.post("/goals", createGoal);
router.patch("/goals/:id", updateGoal);
router.delete("/goals/:id", deleteGoal);

router.get("/calendar/events", listEvents);

export default router;

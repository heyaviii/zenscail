import type { Request, Response } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Note from "../models/Note.js";
import Goal from "../models/Goal.js";
import CalendarEvent from "../models/CalendarEvent.js";

const isValidId = (id: string | string[] | undefined) => typeof id === "string" && mongoose.isValidObjectId(id);

export const listTasks = async (req: Request, res: Response) => {
  const { status, priority, category, search, page = "1", limit = "50" } = req.query;
  const filter: Record<string, unknown> = { userId: req.userId };
  if (typeof status === "string") filter.status = status;
  if (typeof priority === "string") filter.priority = priority;
  if (typeof category === "string") filter.category = category;
  if (typeof search === "string" && search.trim()) filter.$text = { $search: search.trim() };
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 50));
  const [items, total] = await Promise.all([
    Task.find(filter).sort({ completedAt: 1, dueAt: 1, createdAt: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize),
    Task.countDocuments(filter)
  ]);
  res.json({ success: true, data: { items, pagination: { page: pageNumber, limit: pageSize, total } } });
};

export const createTask = async (req: Request, res: Response) => {
  const body = req.body && typeof req.body === "object" ? req.body as Record<string, unknown> : {};
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) return res.status(400).json({ success: false, message: "Task title is required" });
  if (title.length > 200) return res.status(400).json({ success: false, message: "Task title cannot exceed 200 characters" });
  if (body.description !== undefined && (typeof body.description !== "string" || body.description.length > 5000)) {
    return res.status(400).json({ success: false, message: "Task description must be text with at most 5000 characters" });
  }
  if (body.category !== undefined && (typeof body.category !== "string" || body.category.trim().length > 80)) {
    return res.status(400).json({ success: false, message: "Task category must be text with at most 80 characters" });
  }
  if (body.priority !== undefined && !["low", "medium", "high", "urgent"].includes(String(body.priority))) {
    return res.status(400).json({ success: false, message: "Invalid task priority" });
  }
  if (body.status !== undefined && !["todo", "in_progress", "completed", "cancelled"].includes(String(body.status))) {
    return res.status(400).json({ success: false, message: "Invalid task status" });
  }
  for (const dateField of ["dueAt", "reminderAt"] as const) {
    const value = body[dateField];
    if (value !== undefined && value !== null && (typeof value !== "string" || !Number.isFinite(Date.parse(value)))) {
      return res.status(400).json({ success: false, message: `Task ${dateField === "dueAt" ? "due date" : "reminder"} must be a valid date` });
    }
  }
  if (body.tags !== undefined && (!Array.isArray(body.tags) || body.tags.some((tag) => typeof tag !== "string" || tag.length > 40))) {
    return res.status(400).json({ success: false, message: "Task tags must be an array of text values up to 40 characters each" });
  }

  const item = await Task.create({
    userId: req.userId,
    title,
    description: typeof body.description === "string" ? body.description.trim() : "",
    priority: body.priority ?? "medium",
    category: typeof body.category === "string" && body.category.trim() ? body.category.trim() : "General",
    status: body.status ?? "todo",
    dueAt: body.dueAt ? new Date(String(body.dueAt)) : undefined,
    reminderAt: body.reminderAt ? new Date(String(body.reminderAt)) : undefined,
    tags: body.tags ?? []
  });
  res.status(201).json({ success: true, data: { task: item } });
};

export const updateTask = async (req: Request, res: Response) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task id" });
  const update = { ...req.body } as Record<string, unknown>;
  delete update.userId;
  if (req.body.status === "completed") update.completedAt = new Date();
  if (req.body.status && req.body.status !== "completed") update.completedAt = null;
  const item = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $set: update }, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, data: { task: item } });
};

export const deleteTask = async (req: Request, res: Response) => {
  const item = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!item) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, message: "Task deleted" });
};

export const completeTask = async (req: Request, res: Response) => {
  const item = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $set: { status: "completed", completedAt: new Date() } }, { new: true });
  if (!item) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, data: { task: item } });
};

export const listNotes = async (req: Request, res: Response) => {
  const { search, pinned, archived = "false", page = "1", limit = "50" } = req.query;
  const filter: Record<string, unknown> = { userId: req.userId, archived: archived === "true" };
  if (pinned !== undefined) filter.pinned = pinned === "true";
  if (typeof search === "string" && search.trim()) filter.$text = { $search: search.trim() };
  const pageNumber = Math.max(1, Number(page) || 1), pageSize = Math.min(100, Math.max(1, Number(limit) || 50));
  const [items, total] = await Promise.all([Note.find(filter).sort({ pinned: -1, updatedAt: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize), Note.countDocuments(filter)]);
  res.json({ success: true, data: { items, pagination: { page: pageNumber, limit: pageSize, total } } });
};

export const createNote = async (req: Request, res: Response) => {
  if (!req.body.title?.trim()) return res.status(400).json({ success: false, message: "Note title is required" });
  const item = await Note.create({ ...req.body, userId: req.userId });
  res.status(201).json({ success: true, data: { note: item } });
};

export const updateNote = async (req: Request, res: Response) => {
  const update = { ...req.body }; delete update.userId;
  const item = await Note.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $set: update }, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: "Note not found" });
  res.json({ success: true, data: { note: item } });
};

export const deleteNote = async (req: Request, res: Response) => {
  const item = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!item) return res.status(404).json({ success: false, message: "Note not found" });
  res.json({ success: true, message: "Note deleted" });
};

export const listGoals = async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { userId: req.userId };
  if (typeof req.query.status === "string") filter.status = req.query.status;
  const items = await Goal.find(filter).sort({ status: 1, deadlineAt: 1, createdAt: -1 });
  res.json({ success: true, data: { items } });
};

export const createGoal = async (req: Request, res: Response) => {
  if (!req.body.title?.trim()) return res.status(400).json({ success: false, message: "Goal title is required" });
  const item = await Goal.create({ ...req.body, userId: req.userId });
  res.status(201).json({ success: true, data: { goal: item } });
};

export const updateGoal = async (req: Request, res: Response) => {
  const update = { ...req.body }; delete update.userId;
  if (req.body.status === "completed") update.completedAt = new Date();
  if (req.body.status && req.body.status !== "completed") update.completedAt = null;
  const item = await Goal.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $set: update }, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: "Goal not found" });
  res.json({ success: true, data: { goal: item } });
};

export const deleteGoal = async (req: Request, res: Response) => {
  const item = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!item) return res.status(404).json({ success: false, message: "Goal not found" });
  res.json({ success: true, message: "Goal deleted" });
};

export const listEvents = async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { userId: req.userId };
  if (typeof req.query.from === "string" || typeof req.query.to === "string") {
    filter.start = {};
    if (typeof req.query.from === "string") (filter.start as Record<string, unknown>).$gte = new Date(req.query.from);
    if (typeof req.query.to === "string") (filter.start as Record<string, unknown>).$lte = new Date(req.query.to);
  }
  const items = await CalendarEvent.find(filter).sort({ start: 1 });
  res.json({ success: true, data: { items } });
};

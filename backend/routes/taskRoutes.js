import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";

const router = express.Router();

const formatValidationError = (error) => {
  const messages = Object.values(error.errors).map((err) => err.message);
  return messages.join(", ");
};

// GET /api/tasks - Fetch all tasks sorted newest first, with optional filters
router.get("/", async (req, res) => {
  try {
    const { status, priority } = req.query;
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (priority && priority !== "All") {
      filter.priority = priority;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tasks" });
  }
});

// POST /api/tasks - Create a new task
router.post("/", async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;
    const trimmedTitle = typeof title === "string" ? title.trim() : "";

    if (!trimmedTitle) {
      return res.status(400).json({ message: "Task title is required" });
    }

    const task = await Task.create({
      title: trimmedTitle,
      description: typeof description === "string" ? description.trim() : "",
      priority,
      status,
    });

    res.status(201).json(task);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: formatValidationError(error) });
    }
    res.status(500).json({ message: "Failed to create task" });
  }
});

// PUT /api/tasks/:id - Update an existing task
router.put("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid task ID" });
  }

  try {
    const updates = {};
    const allowedFields = ["title", "description", "priority", "status"];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.title !== undefined) {
      const trimmedTitle =
        typeof updates.title === "string" ? updates.title.trim() : "";
      if (!trimmedTitle) {
        return res.status(400).json({ message: "Task title is required" });
      }
      updates.title = trimmedTitle;
    }

    const updatedTask = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: formatValidationError(error) });
    }
    res.status(500).json({ message: "Failed to update task" });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid task ID" });
  }

  try {
    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted", id: deletedTask._id });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete task" });
  }
});

export default router;

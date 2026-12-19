
const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

const escapeRegex = value =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get logged-in user's tasks
router.get("/", async (req, res, next) => {
  try {
    const { search, priority, status } = req.query;

    const filter = {
      user: req.user._id
    };

    if (search) {
      const safeSearch = escapeRegex(search);

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } }
      ];
    }

    if (priority && ["Low", "Medium", "High"].includes(priority)) {
      filter.priority = priority;
    }

    if (status === "completed") {
      filter.completed = true;
    }

    if (status === "pending") {
      filter.completed = false;
    }

    const tasks = await Task.find(filter).sort({
      createdAt: -1
    });

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

// Create task
router.post("/", async (req, res, next) => {
  try {
    const {
      title,
      description = "",
      priority = "Medium",
      dueAt = null
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required."
      });
    }

    if (!["Low", "Medium", "High"].includes(priority)) {
      return res.status(400).json({
        message: "Invalid priority."
      });
    }

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description,
      priority,
      dueAt: dueAt || null
    });

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

// Get one task
router.get("/:id", async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
});

// Update task
router.put("/:id", async (req, res, next) => {
  try {
    const { title, description, priority, dueAt } = req.body;

    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Task title cannot be empty."
        });
      }

      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = description;
    }

    if (priority !== undefined) {
      if (!["Low", "Medium", "High"].includes(priority)) {
        return res.status(400).json({
          message: "Invalid priority."
        });
      }

      updates.priority = priority;
    }

    if (dueAt !== undefined) {
      updates.dueAt = dueAt || null;
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
});

// Complete or reopen task
router.patch("/:id/toggle", async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    task.completed = !task.completed;

    await task.save();

    res.json({ task });
  } catch (error) {
    next(error);
  }
});

// Delete task
router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.json({
      message: "Task deleted successfully."
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

const Task = require('../models/Task');

const STATUSES = ['pending', 'in-progress', 'completed'];

const getTasks = async (req, res, next) => {
  try {
    const { status, search, sort } = req.query;
    const filter = { user: req.user._id };

    if (status && STATUSES.includes(status)) {
      filter.status = status;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: escaped, $options: 'i' };
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      due: { dueDate: 1 },
    };

    const tasks = await Task.find(filter).sort(sortMap[sort] || sortMap.newest);
    res.json({ count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }
    res.json({ task });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error('Title is required');
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
    });

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    const fields = ['title', 'description', 'status', 'priority', 'dueDate'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = field === 'dueDate' && !req.body[field] ? null : req.body[field];
      }
    });

    const updated = await task.save();
    res.json({ task: updated });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }
    res.json({ message: 'Task deleted', id: task._id });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };

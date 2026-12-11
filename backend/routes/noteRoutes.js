
const express = require("express");
const mongoose = require("mongoose");
const Note = require("../models/Note");
const authMiddleware = require("../middleware/authMiddleware");
const cacheMiddleware = require("../middleware/cacheMiddleware");
const { redisClient } = require("../config/redis");
const { answerQuestionFromNotes } = require("../services/aiService");

const router = express.Router();

// CLEAR USER NOTES CACHE
async function clearNotesCache(userId) {
    try {
        if (redisClient.isReady) {
            await redisClient.del(`notes:${userId}`);
        }
    } catch (error) {
        console.error("Cache clear error:", error.message);
    }
}

// CREATE NOTE
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, content, subject } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof content !== "string" || !content.trim() ||
            typeof subject !== "string" || !subject.trim()
        ) {
            return res.status(400).json({
                message: "Valid title, content and subject are required"
            });
        }

        const note = await Note.create({
            title: title.trim(),
            content: content.trim(),
            subject: subject.trim(),
            userId: req.user.userId
        });

        await clearNotesCache(req.user.userId);

        res.status(201).json({
            message: "Note created successfully",
            note
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create note"
        });
    }
});

// GET ALL NOTES WITH REDIS CACHE
router.get("/", authMiddleware, cacheMiddleware, async (req, res) => {
    try {
        const notes = await Note.find({
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({ notes });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notes"
        });
    }
});

// AI QUESTION AND ANSWER FROM A NOTE
router.post("/:id/ask", authMiddleware, async (req, res) => {
    try {
        const { question } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        if (
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                message: "A valid question is required"
            });
        }

        // Find only the logged-in user's note
        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        // Generate answer using the selected note
        const answer = await answerQuestionFromNotes(
            note.content,
            question.trim()
        );

        return res.status(200).json({
            message: "Answer generated successfully",
            question: question.trim(),
            answer
        });

    } catch (error) {
        console.error("AI question answering error:", error.message);

        return res.status(503).json({
            message: "AI question answering is currently unavailable"
        });
    }
});

// GET ONE NOTE
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.status(200).json({ note });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch note"
        });
    }
});

// UPDATE NOTE
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { title, content, subject } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        if (
            typeof title !== "string" || !title.trim() ||
            typeof content !== "string" || !content.trim() ||
            typeof subject !== "string" || !subject.trim()
        ) {
            return res.status(400).json({
                message: "Valid note details are required"
            });
        }

        const note = await Note.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            {
                title: title.trim(),
                content: content.trim(),
                subject: subject.trim()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        await clearNotesCache(req.user.userId);

        res.status(200).json({
            message: "Note updated successfully",
            note
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update note"
        });
    }
});

// DELETE NOTE
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        await clearNotesCache(req.user.userId);

        res.status(200).json({
            message: "Note deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete note"
        });
    }
});

module.exports = router;

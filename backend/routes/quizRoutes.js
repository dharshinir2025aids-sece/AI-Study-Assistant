const express = require("express");
const mongoose = require("mongoose");
const Quiz = require("../models/Quiz");
const authMiddleware = require("../middleware/authMiddleware");
const { generateQuizFromNotes } = require("../services/aiService");

const router = express.Router();

// VALIDATE QUESTIONS
function validateQuestions(questions) {
    if (!Array.isArray(questions) || questions.length === 0) {
        return false;
    }

    return questions.every((q) =>
        typeof q.question === "string" &&
        q.question.trim() !== "" &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        q.options.every(
            (option) =>
                typeof option === "string" &&
                option.trim() !== ""
        ) &&
        typeof q.correctAnswer === "string" &&
        q.options.includes(q.correctAnswer)
    );
}

// CREATE DEMO QUESTIONS FROM STUDY NOTES
function generateDemoQuestions(notes, numberOfQuestions) {
    const sentences = notes
        .split(/[.!?\n]+/)
        .map((sentence) => sentence.trim())
        .filter((sentence) => sentence.length > 10);

    const questions = [];

    for (let i = 0; i < numberOfQuestions; i++) {
        const answer = sentences[i % sentences.length] ||
            "Study notes are important for learning.";

        const shortAnswer = answer.length > 100
            ? answer.substring(0, 100).trim()
            : answer;

        const options = [
            shortAnswer,
            "This statement is not present in the notes.",
            "None of the above.",
            "All topics are unrelated."
        ];

        questions.push({
            question: `Demo Question ${i + 1}: Which statement matches your study notes?`,
            options,
            correctAnswer: shortAnswer
        });
    }

    return questions;
}

// GENERATE QUIZ FROM NOTES
router.post("/generate", authMiddleware, async (req, res) => {
    try {
        const {
            title,
            subject,
            notes,
            numberOfQuestions = 5
        } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof subject !== "string" ||
            !subject.trim() ||
            typeof notes !== "string" ||
            !notes.trim()
        ) {
            return res.status(400).json({
                message: "Title, subject and study notes are required"
            });
        }

        if (
            !Number.isInteger(numberOfQuestions) ||
            numberOfQuestions < 1 ||
            numberOfQuestions > 10
        ) {
            return res.status(400).json({
                message: "Number of questions must be between 1 and 10"
            });
        }

        let questions;
        let mode = "ai";

        try {
            questions = await generateQuizFromNotes(
                notes,
                numberOfQuestions
            );

            if (!validateQuestions(questions)) {
                throw new Error("AI generated invalid questions");
            }

        } catch (aiError) {
            console.error(
                "AI unavailable. Using demo quiz:",
                aiError.message
            );

            mode = "demo";
            questions = generateDemoQuestions(
                notes,
                numberOfQuestions
            );
        }

        const newQuiz = new Quiz({
            title: title.trim(),
            subject: subject.trim(),
            questions,
            userId: req.user.userId
        });

        await newQuiz.save();

        return res.status(201).json({
            message: mode === "ai"
                ? "AI quiz generated successfully"
                : "Demo quiz generated successfully",
            mode,
            quiz: newQuiz
        });

    } catch (error) {
        console.error("Quiz generation error:", error.message);

        return res.status(500).json({
            message: "Unable to create quiz. Please try again."
        });
    }
});

// CREATE QUIZ MANUALLY
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, subject, questions } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof subject !== "string" ||
            !subject.trim()
        ) {
            return res.status(400).json({
                message: "Valid title and subject are required"
            });
        }

        if (!validateQuestions(questions)) {
            return res.status(400).json({
                message: "Invalid questions or options"
            });
        }

        const newQuiz = new Quiz({
            title: title.trim(),
            subject: subject.trim(),
            questions,
            userId: req.user.userId
        });

        await newQuiz.save();

        res.status(201).json({
            message: "Quiz created successfully",
            quiz: newQuiz
        });

    } catch (error) {
        console.error("Create quiz error:", error.message);

        res.status(500).json({
            message: "Failed to create quiz"
        });
    }
});

// GET ALL QUIZZES
router.get("/", authMiddleware, async (req, res) => {
    try {
        const quizzes = await Quiz.find({
            userId: req.user.userId
        })
            .select("title subject createdAt")
            .sort({ createdAt: -1 });

        res.status(200).json({ quizzes });

    } catch (error) {
        console.error("Fetch quizzes error:", error.message);

        res.status(500).json({
            message: "Failed to fetch quizzes"
        });
    }
});

// GET ONE QUIZ
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid quiz ID"
            });
        }

        const quiz = await Quiz.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        const safeQuestions = quiz.questions.map((q) => ({
            _id: q._id,
            question: q.question,
            options: q.options
        }));

        res.status(200).json({
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                subject: quiz.subject,
                questions: safeQuestions
            }
        });

    } catch (error) {
        console.error("Fetch quiz error:", error.message);

        res.status(500).json({
            message: "Failed to fetch quiz"
        });
    }
});

// UPDATE QUIZ
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { title, subject, questions } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid quiz ID"
            });
        }

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof subject !== "string" ||
            !subject.trim() ||
            !validateQuestions(questions)
        ) {
            return res.status(400).json({
                message: "Please provide valid quiz details"
            });
        }

        const updatedQuiz = await Quiz.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            {
                title: title.trim(),
                subject: subject.trim(),
                questions
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedQuiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.status(200).json({
            message: "Quiz updated successfully",
            quiz: updatedQuiz
        });

    } catch (error) {
        console.error("Update quiz error:", error.message);

        res.status(500).json({
            message: "Failed to update quiz"
        });
    }
});

// DELETE QUIZ
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid quiz ID"
            });
        }

        const deletedQuiz = await Quiz.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!deletedQuiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.status(200).json({
            message: "Quiz deleted successfully"
        });

    } catch (error) {
        console.error("Delete quiz error:", error.message);

        res.status(500).json({
            message: "Failed to delete quiz"
        });
    }
});

module.exports = router;
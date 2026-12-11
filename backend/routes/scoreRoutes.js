const express = require("express");
const Score = require("../models/Score");
const Quiz = require("../models/Quiz");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// SUBMIT QUIZ AND CALCULATE SCORE
router.post("/submit/:quizId", authMiddleware, async (req, res) => {
    try {
        const { answers } = req.body;

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                message: "Answers must be an array"
            });
        }

        const quiz = await Quiz.findOne({
            _id: req.params.quizId,
            userId: req.user.userId
        });

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        if (answers.length !== quiz.questions.length) {
            return res.status(400).json({
                message: "Please answer all questions"
            });
        }

        let correctAnswers = 0;

        quiz.questions.forEach((question, index) => {
            if (
                typeof answers[index] === "string" &&
                answers[index].trim().toLowerCase() ===
                question.correctAnswer.trim().toLowerCase()
            ) {
                correctAnswers++;
            }
        });

        const totalQuestions = quiz.questions.length;
        const percentage = (correctAnswers / totalQuestions) * 100;

        const newScore = new Score({
            userId: req.user.userId,
            quizId: quiz._id,
            totalQuestions,
            correctAnswers,
            score: correctAnswers,
            percentage: Number(percentage.toFixed(2))
        });

        await newScore.save();

        res.status(201).json({
            message: "Quiz submitted successfully",
            result: newScore
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to submit quiz"
        });
    }
});

// GET USER'S SCORE HISTORY
router.get("/", authMiddleware, async (req, res) => {
    try {
        const scores = await Score.find({
            userId: req.user.userId
        })
            .populate("quizId", "title subject")
            .sort({ createdAt: -1 });

        res.status(200).json({
            scores
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch scores"
        });
    }
});

module.exports = router;
const mongoose = require("mongoose");

const scoreSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        quizId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true
        },

        totalQuestions: {
            type: Number,
            required: true,
            min: 1
        },

        correctAnswers: {
            type: Number,
            required: true,
            min: 0
        },

        score: {
            type: Number,
            required: true,
            min: 0
        },

        percentage: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Score", scoreSchema);
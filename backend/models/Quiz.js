const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        subject: {
            type: String,
            required: true,
            trim: true
        },

        questions: [
            {
                question: {
                    type: String,
                    required: true
                },

                options: {
                    type: [String],
                    required: true
                },

                correctAnswer: {
                    type: String,
                    required: true
                },

                explanation: {
                    type: String,
                    default: ""
                }
            }
        ],

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Quiz", quizSchema);
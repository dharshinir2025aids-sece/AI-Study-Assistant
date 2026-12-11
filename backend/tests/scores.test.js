const request = require("supertest");
const express = require("express");

const USER_ID = "507f1f77bcf86cd799439011";
const QUIZ_ID = "507f1f77bcf86cd799439012";

jest.mock("../middleware/authMiddleware", () => {
    return (req, res, next) => {
        if (!req.headers.authorization) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        req.user = {
            userId: "507f1f77bcf86cd799439011"
        };

        next();
    };
});

jest.mock("../models/Score", () => {
    const mockScore = jest.fn();

    mockScore.find = jest.fn();

    return mockScore;
});

jest.mock("../models/Quiz", () => ({
    findOne: jest.fn()
}));

const Score = require("../models/Score");
const Quiz = require("../models/Quiz");

const scoreRoutes = require("../routes/scoreRoutes");

const app = express();

app.use(express.json());
app.use("/api/scores", scoreRoutes);

const sampleQuiz = {
    _id: QUIZ_ID,
    questions: [
        {
            question: "What is JavaScript?",
            correctAnswer: "Programming Language"
        },
        {
            question: "What is React?",
            correctAnswer: "JavaScript Library"
        }
    ]
};

describe("Score API Tests", () => {

    beforeEach(() => {
        jest.clearAllMocks();

        Score.mockImplementation(function (data) {
            Object.assign(this, data);

            this._id = "507f1f77bcf86cd799439013";

            this.save = jest.fn().mockResolvedValue(this);
        });
    });

    // SUCCESSFUL QUIZ SUBMISSION
    test("Should submit quiz and calculate score successfully", async () => {

        Quiz.findOne.mockResolvedValue(sampleQuiz);

        const response = await request(app)
            .post(`/api/scores/submit/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                answers: [
                    "Programming Language",
                    "JavaScript Library"
                ]
            });

        expect(response.status).toBe(201);

        expect(response.body.message).toBe(
            "Quiz submitted successfully"
        );

        expect(response.body.result.correctAnswers).toBe(2);
        expect(response.body.result.totalQuestions).toBe(2);
        expect(response.body.result.percentage).toBe(100);
    });

    // INVALID ANSWERS
    test("Should reject answers that are not an array", async () => {

        const response = await request(app)
            .post(`/api/scores/submit/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                answers: "wrong format"
            });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Answers must be an array"
        );
    });

    // QUIZ NOT FOUND
    test("Should return 404 when quiz is not found", async () => {

        Quiz.findOne.mockResolvedValue(null);

        const response = await request(app)
            .post(`/api/scores/submit/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                answers: ["Answer 1", "Answer 2"]
            });

        expect(response.status).toBe(404);
    });

    // INCOMPLETE ANSWERS
    test("Should reject incomplete answers", async () => {

        Quiz.findOne.mockResolvedValue(sampleQuiz);

        const response = await request(app)
            .post(`/api/scores/submit/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                answers: ["Programming Language"]
            });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Please answer all questions"
        );
    });

    // INCORRECT ANSWERS
    test("Should calculate score for incorrect answers", async () => {

        Quiz.findOne.mockResolvedValue(sampleQuiz);

        const response = await request(app)
            .post(`/api/scores/submit/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                answers: [
                    "Wrong Answer",
                    "JavaScript Library"
                ]
            });

        expect(response.status).toBe(201);

        expect(response.body.result.correctAnswers).toBe(1);
        expect(response.body.result.totalQuestions).toBe(2);
        expect(response.body.result.percentage).toBe(50);
    });

    // GET SCORE HISTORY
    test("Should fetch score history successfully", async () => {

        Score.find.mockReturnValue({
            populate: jest.fn().mockReturnThis(),
            sort: jest.fn().mockResolvedValue([
                {
                    _id: "507f1f77bcf86cd799439013",
                    totalQuestions: 2,
                    correctAnswers: 2,
                    percentage: 100
                }
            ])
        });

        const response = await request(app)
            .get("/api/scores")
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(200);
        expect(response.body.scores).toHaveLength(1);
    });

    // UNAUTHORIZED ACCESS
    test("Should reject unauthorized score submission", async () => {

        const response = await request(app)
            .post(`/api/scores/submit/${QUIZ_ID}`)
            .send({
                answers: [
                    "Programming Language",
                    "JavaScript Library"
                ]
            });

        expect(response.status).toBe(401);
    });

});

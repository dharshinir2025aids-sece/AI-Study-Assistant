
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

jest.mock("../models/Quiz", () => {
    const mockQuiz = jest.fn();

    mockQuiz.find = jest.fn();
    mockQuiz.findOne = jest.fn();
    mockQuiz.findOneAndUpdate = jest.fn();
    mockQuiz.findOneAndDelete = jest.fn();

    return mockQuiz;
});

// Mock Gemini AI service
jest.mock("../services/aiService", () => ({
    generateQuizFromNotes: jest.fn()
}));

const Quiz = require("../models/Quiz");
const { generateQuizFromNotes } = require("../services/aiService");
const quizRoutes = require("../routes/quizRoutes");

const app = express();

app.use(express.json());
app.use("/api/quizzes", quizRoutes);

const sampleQuestions = [
    {
        question: "What is JavaScript?",
        options: [
            "Programming Language",
            "Database",
            "Operating System"
        ],
        correctAnswer: "Programming Language"
    }
];

const sampleNotes = "JavaScript is a programming language.";

describe("Quiz API Tests", () => {

    beforeEach(() => {
        jest.clearAllMocks();

        Quiz.mockImplementation(function (data) {
            Object.assign(this, data);

            this._id = QUIZ_ID;

            this.save = jest.fn().mockResolvedValue(this);
        });

        generateQuizFromNotes.mockResolvedValue(sampleQuestions);
    });

    // CREATE QUIZ
    test("Should create quiz successfully", async () => {

        const response = await request(app)
            .post("/api/quizzes")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "JavaScript Quiz",
                subject: "Programming",
                questions: sampleQuestions
            });

        expect(response.status).toBe(201);

        expect(response.body.message).toBe(
            "Quiz created successfully"
        );

        expect(response.body.quiz.title).toBe(
            "JavaScript Quiz"
        );
    });

    // INVALID QUIZ DETAILS
    test("Should reject invalid quiz details", async () => {

        const response = await request(app)
            .post("/api/quizzes")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "",
                subject: "",
                questions: []
            });

        expect(response.status).toBe(400);
    });

    // INVALID QUESTIONS
    test("Should reject invalid questions", async () => {

        const response = await request(app)
            .post("/api/quizzes")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "JavaScript Quiz",
                subject: "Programming",
                questions: [
                    {
                        question: "",
                        options: ["A", "B"],
                        correctAnswer: "A"
                    }
                ]
            });

        expect(response.status).toBe(400);
    });

    // UNAUTHORIZED ACCESS
    test("Should reject unauthorized quiz creation", async () => {

        const response = await request(app)
            .post("/api/quizzes")
            .send({
                title: "JavaScript Quiz",
                subject: "Programming",
                questions: sampleQuestions
            });

        expect(response.status).toBe(401);
    });

    // GET ALL QUIZZES
    test("Should fetch all quizzes successfully", async () => {

        Quiz.find.mockReturnValue({
            select: jest.fn().mockReturnThis(),
            sort: jest.fn().mockResolvedValue([
                {
                    _id: QUIZ_ID,
                    title: "JavaScript Quiz",
                    subject: "Programming"
                }
            ])
        });

        const response = await request(app)
            .get("/api/quizzes")
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(200);
        expect(response.body.quizzes).toHaveLength(1);
    });

    // GET ONE QUIZ
    test("Should fetch one quiz successfully", async () => {

        Quiz.findOne.mockResolvedValue({
            _id: QUIZ_ID,
            title: "JavaScript Quiz",
            subject: "Programming",
            questions: [
                {
                    _id: "507f1f77bcf86cd799439013",
                    question: "What is JavaScript?",
                    options: [
                        "Programming Language",
                        "Database"
                    ],
                    correctAnswer: "Programming Language"
                }
            ]
        });

        const response = await request(app)
            .get(`/api/quizzes/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(200);

        expect(response.body.quiz.title).toBe(
            "JavaScript Quiz"
        );

        expect(
            response.body.quiz.questions[0].correctAnswer
        ).toBeUndefined();
    });

    // INVALID QUIZ ID
    test("Should reject invalid quiz ID", async () => {

        const response = await request(app)
            .get("/api/quizzes/invalid-id")
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(400);
    });

    // QUIZ NOT FOUND
    test("Should return 404 when quiz is not found", async () => {

        Quiz.findOne.mockResolvedValue(null);

        const response = await request(app)
            .get(`/api/quizzes/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(404);
    });

    // UPDATE QUIZ
    test("Should update quiz successfully", async () => {

        Quiz.findOneAndUpdate.mockResolvedValue({
            _id: QUIZ_ID,
            title: "Updated Quiz",
            subject: "Programming",
            questions: sampleQuestions
        });

        const response = await request(app)
            .put(`/api/quizzes/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                title: "Updated Quiz",
                subject: "Programming",
                questions: sampleQuestions
            });

        expect(response.status).toBe(200);

        expect(response.body.message).toBe(
            "Quiz updated successfully"
        );
    });

    // INVALID UPDATE
    test("Should reject invalid quiz update", async () => {

        const response = await request(app)
            .put(`/api/quizzes/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                title: "",
                subject: "",
                questions: []
            });

        expect(response.status).toBe(400);
    });

    // DELETE QUIZ
    test("Should delete quiz successfully", async () => {

        Quiz.findOneAndDelete.mockResolvedValue({
            _id: QUIZ_ID
        });

        const response = await request(app)
            .delete(`/api/quizzes/${QUIZ_ID}`)
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(200);

        expect(response.body.message).toBe(
            "Quiz deleted successfully"
        );
    });

    // AI QUIZ GENERATION TESTS

    test("Should generate AI quiz successfully", async () => {

        const response = await request(app)
            .post("/api/quizzes/generate")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "AI JavaScript Quiz",
                subject: "Programming",
                notes: sampleNotes,
                numberOfQuestions: 1
            });

        expect(response.status).toBe(201);

        expect(response.body.message).toBe(
            "AI quiz generated successfully"
        );

        expect(generateQuizFromNotes).toHaveBeenCalledWith(
            sampleNotes,
            1
        );

        expect(response.body.quiz.title).toBe(
            "AI JavaScript Quiz"
        );
    });

    test("Should reject AI quiz generation without notes", async () => {

        const response = await request(app)
            .post("/api/quizzes/generate")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "JavaScript Quiz",
                subject: "Programming",
                notes: ""
            });

        expect(response.status).toBe(400);

        expect(generateQuizFromNotes).not.toHaveBeenCalled();
    });

    test("Should reject invalid number of AI questions", async () => {

        const response = await request(app)
            .post("/api/quizzes/generate")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "JavaScript Quiz",
                subject: "Programming",
                notes: sampleNotes,
                numberOfQuestions: 20
            });

        expect(response.status).toBe(400);

        expect(generateQuizFromNotes).not.toHaveBeenCalled();
    });

    test("Should handle AI service failure", async () => {

        generateQuizFromNotes.mockRejectedValue(
            new Error("AI service unavailable")
        );

        const response = await request(app)
            .post("/api/quizzes/generate")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "JavaScript Quiz",
                subject: "Programming",
                notes: sampleNotes,
                numberOfQuestions: 5
            });

        expect(response.status).toBe(503);

        expect(response.body.message).toBe(
            "AI quiz generation is currently unavailable"
        );
    });

    test("Should reject unauthorized AI quiz generation", async () => {

        const response = await request(app)
            .post("/api/quizzes/generate")
            .send({
                title: "JavaScript Quiz",
                subject: "Programming",
                notes: sampleNotes
            });

        expect(response.status).toBe(401);
    });

});

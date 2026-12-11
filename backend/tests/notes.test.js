
const request = require("supertest");
const express = require("express");

const USER_ID = "507f1f77bcf86cd799439011";
const NOTE_ID = "507f1f77bcf86cd799439012";

// Mock Authentication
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

// Mock Cache Middleware
jest.mock("../middleware/cacheMiddleware", () => {
    return (req, res, next) => next();
});

// Mock Redis
jest.mock("../config/redis", () => ({
    redisClient: {
        isReady: false,
        del: jest.fn()
    }
}));

// Mock Note Model
jest.mock("../models/Note", () => ({
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findOneAndDelete: jest.fn()
}));

// Mock AI Service
jest.mock("../services/aiService", () => ({
    answerQuestionFromNotes: jest.fn()
}));

const Note = require("../models/Note");
const { answerQuestionFromNotes } = require("../services/aiService");
const noteRoutes = require("../routes/noteRoutes");

const app = express();

app.use(express.json());
app.use("/api/notes", noteRoutes);

describe("Notes API Tests", () => {

    beforeEach(() => {
        jest.clearAllMocks();

        answerQuestionFromNotes.mockResolvedValue(
            "JavaScript is a programming language."
        );
    });

    // CREATE NOTE

    test("Should create note successfully", async () => {
        Note.create.mockResolvedValue({
            _id: NOTE_ID,
            title: "JavaScript",
            content: "Learning React",
            subject: "Programming",
            userId: USER_ID
        });

        const response = await request(app)
            .post("/api/notes")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "JavaScript",
                content: "Learning React",
                subject: "Programming"
            });

        expect(response.status).toBe(201);
        expect(response.body.message).toBe("Note created successfully");
    });

    test("Should reject invalid note details", async () => {
        const response = await request(app)
            .post("/api/notes")
            .set("Authorization", "Bearer test-token")
            .send({
                title: "",
                content: "",
                subject: ""
            });

        expect(response.status).toBe(400);
    });

    test("Should reject unauthorized note creation", async () => {
        const response = await request(app)
            .post("/api/notes")
            .send({
                title: "JavaScript",
                content: "Learning React",
                subject: "Programming"
            });

        expect(response.status).toBe(401);
    });

    // GET ALL NOTES

    test("Should fetch all notes successfully", async () => {
        Note.find.mockReturnValue({
            sort: jest.fn().mockResolvedValue([
                {
                    _id: NOTE_ID,
                    title: "JavaScript",
                    content: "Learning React",
                    subject: "Programming"
                }
            ])
        });

        const response = await request(app)
            .get("/api/notes")
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(200);
        expect(response.body.notes).toHaveLength(1);
    });

    // GET ONE NOTE

    test("Should fetch one note successfully", async () => {
        Note.findOne.mockResolvedValue({
            _id: NOTE_ID,
            title: "JavaScript",
            content: "Learning React",
            subject: "Programming"
        });

        const response = await request(app)
            .get(`/api/notes/${NOTE_ID}`)
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(200);
        expect(response.body.note.title).toBe("JavaScript");
    });

    test("Should reject invalid note ID", async () => {
        const response = await request(app)
            .get("/api/notes/invalid-id")
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(400);
    });

    // UPDATE NOTE

    test("Should update note successfully", async () => {
        Note.findOneAndUpdate.mockResolvedValue({
            _id: NOTE_ID,
            title: "Updated JavaScript",
            content: "Updated content",
            subject: "Programming"
        });

        const response = await request(app)
            .put(`/api/notes/${NOTE_ID}`)
            .set("Authorization", "Bearer test-token")
            .send({
                title: "Updated JavaScript",
                content: "Updated content",
                subject: "Programming"
            });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Note updated successfully");
    });

    // DELETE NOTE

    test("Should delete note successfully", async () => {
        Note.findOneAndDelete.mockResolvedValue({
            _id: NOTE_ID
        });

        const response = await request(app)
            .delete(`/api/notes/${NOTE_ID}`)
            .set("Authorization", "Bearer test-token");

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Note deleted successfully");
    });

    // AI QUESTION AND ANSWER TESTS

    test("Should answer question using study notes successfully", async () => {

        Note.findOne.mockResolvedValue({
            _id: NOTE_ID,
            content: "JavaScript is a programming language.",
            userId: USER_ID
        });

        const response = await request(app)
            .post(`/api/notes/${NOTE_ID}/ask`)
            .set("Authorization", "Bearer test-token")
            .send({
                question: "What is JavaScript?"
            });

        expect(response.status).toBe(200);

        expect(response.body.message).toBe(
            "Answer generated successfully"
        );

        expect(response.body.answer).toBe(
            "JavaScript is a programming language."
        );

        expect(answerQuestionFromNotes).toHaveBeenCalledWith(
            "JavaScript is a programming language.",
            "What is JavaScript?"
        );
    });

    test("Should reject AI question without question text", async () => {

        const response = await request(app)
            .post(`/api/notes/${NOTE_ID}/ask`)
            .set("Authorization", "Bearer test-token")
            .send({
                question: ""
            });

        expect(response.status).toBe(400);

        expect(answerQuestionFromNotes).not.toHaveBeenCalled();
    });

    test("Should reject invalid note ID for AI question", async () => {

        const response = await request(app)
            .post("/api/notes/invalid-id/ask")
            .set("Authorization", "Bearer test-token")
            .send({
                question: "What is JavaScript?"
            });

        expect(response.status).toBe(400);

        expect(answerQuestionFromNotes).not.toHaveBeenCalled();
    });

    test("Should return 404 when note is not found for AI question", async () => {

        Note.findOne.mockResolvedValue(null);

        const response = await request(app)
            .post(`/api/notes/${NOTE_ID}/ask`)
            .set("Authorization", "Bearer test-token")
            .send({
                question: "What is JavaScript?"
            });

        expect(response.status).toBe(404);

        expect(answerQuestionFromNotes).not.toHaveBeenCalled();
    });

    test("Should handle AI question answering failure", async () => {

        Note.findOne.mockResolvedValue({
            _id: NOTE_ID,
            content: "JavaScript is a programming language.",
            userId: USER_ID
        });

        answerQuestionFromNotes.mockRejectedValue(
            new Error("AI service unavailable")
        );

        const response = await request(app)
            .post(`/api/notes/${NOTE_ID}/ask`)
            .set("Authorization", "Bearer test-token")
            .send({
                question: "What is JavaScript?"
            });

        expect(response.status).toBe(503);

        expect(response.body.message).toBe(
            "AI question answering is currently unavailable"
        );
    });

});

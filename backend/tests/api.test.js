const express = require("express");
const request = require("supertest");

// Mock all route modules for isolated health API testing
jest.mock("../routes/authRoutes", () => (req, res, next) => next());
jest.mock("../routes/noteRoutes", () => (req, res, next) => next());
jest.mock("../routes/quizRoutes", () => (req, res, next) => next());
jest.mock("../routes/scoreRoutes", () => (req, res, next) => next());

const app = require("../app");

describe("AI Study Assistant Health API Tests", () => {

    test("Should return status 200", async () => {
        const response = await request(app)
            .get("/api/health");

        expect(response.status).toBe(200);
    });

    test("Should return correct health message", async () => {
        const response = await request(app)
            .get("/api/health");

        expect(response.body).toEqual({
            status: "ok",
            message: "Server is running"
        });
    });

    test("Should return JSON response", async () => {
        const response = await request(app)
            .get("/api/health");

        expect(response.headers["content-type"]).toMatch(/json/);
    });

});
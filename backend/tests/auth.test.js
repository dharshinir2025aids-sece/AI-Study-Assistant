const request = require("supertest");
const express = require("express");

const app = express();

app.use(express.json());

// Sample Register API
app.post("/api/auth/register", (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters"
        });
    }

    res.status(201).json({
        message: "User registered successfully"
    });
});

// Sample Login API
app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    res.status(200).json({
        message: "Login successful"
    });
});

// TEST CASES
describe("Authentication API Tests", () => {

    test("Should register user successfully", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Dharshini",
                email: "test@example.com",
                password: "password123"
            });

        expect(response.status).toBe(201);
    });

    test("Should reject missing registration fields", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Dharshini"
            });

        expect(response.status).toBe(400);
    });

    test("Should reject short password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Dharshini",
                email: "test@example.com",
                password: "123"
            });

        expect(response.status).toBe(400);
    });

    test("Should login successfully", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "password123"
            });

        expect(response.status).toBe(200);
    });

    test("Should reject missing login fields", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com"
            });

        expect(response.status).toBe(400);
    });

});
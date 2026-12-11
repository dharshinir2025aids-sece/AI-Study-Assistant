import React from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StudyNotes from "./pages/StudyNotes";
import QuizGenerator from "./pages/QuizGenerator";
import MyScores from "./pages/MyScores";
import AskAI from "./pages/AskAI";

import "./App.css";

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    return token ? children : <Navigate to="/login" replace />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/study-notes"
                    element={
                        <ProtectedRoute>
                            <StudyNotes />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/quiz-generator"
                    element={
                        <ProtectedRoute>
                            <QuizGenerator />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-scores"
                    element={
                        <ProtectedRoute>
                            <MyScores />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/ask-ai"
                    element={
                        <ProtectedRoute>
                            <AskAI />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");
const quizRoutes = require("./routes/quizRoutes");
const scoreRoutes = require("./routes/scoreRoutes");

const app = express();

// CORS Configuration
const corsOptions = {
    origin: [
        "https://ai-study-assistant-six-mocha.vercel.app"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.json({
        message: "AI Study Assistant API is running"
    });
});

// Health Check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Server is running"
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/scores", scoreRoutes);

// Export app for testing
module.exports = app;
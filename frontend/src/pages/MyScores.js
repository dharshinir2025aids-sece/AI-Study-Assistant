import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./MyScores.css";

function MyScores() {
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        fetchScores();
    }, []);

    const fetchScores = async () => {
        try {
            const response = await API.get("/scores");
            setScores(response.data.scores || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load scores. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const totalQuizzes = scores.length;

    const averageScore = totalQuizzes > 0
        ? Math.round(
            scores.reduce((total, item) => total + item.percentage, 0) /
            totalQuizzes
        )
        : 0;

    const bestScore = totalQuizzes > 0
        ? Math.max(...scores.map((item) => item.percentage))
        : 0;

    return (
        <div className="scores-page">

            <nav className="scores-navbar">
                <div className="scores-brand">
                    <span>✿</span> StudyBloom
                </div>

                <button onClick={() => navigate("/dashboard")}>
                    ← Dashboard
                </button>
            </nav>

            <main className="scores-main">

                <section className="scores-welcome">
                    <div>
                        <span className="scores-tag">
                            YOUR LEARNING JOURNEY ✨
                        </span>

                        <h1>Your Progress, Your Pride! 🌷</h1>

                        <p>
                            Every quiz is a step forward.
                            Keep practising and celebrate your progress!
                        </p>
                    </div>

                    <div className="scores-welcome-icon">
                        🏆
                    </div>
                </section>

                {!loading && !error && (
                    <section className="scores-stats">

                        <div className="score-stat-card">
                            <span>📝</span>
                            <p>Total Quizzes</p>
                            <h2>{totalQuizzes}</h2>
                        </div>

                        <div className="score-stat-card">
                            <span>🌸</span>
                            <p>Average Score</p>
                            <h2>{averageScore}%</h2>
                        </div>

                        <div className="score-stat-card">
                            <span>⭐</span>
                            <p>Best Score</p>
                            <h2>{bestScore}%</h2>
                        </div>

                    </section>
                )}

                <section className="scores-content">

                    <div className="scores-section-heading">
                        <h2>My Quiz History</h2>
                        <p>Have a look at your completed quizzes.</p>
                    </div>

                    {loading && (
                        <div className="scores-message">
                            Loading your scores... 🌷
                        </div>
                    )}

                    {error && (
                        <div className="scores-error">
                            ⚠️ {error}
                        </div>
                    )}

                    {!loading && !error && scores.length === 0 && (
                        <div className="scores-empty">

                            <div>📚</div>

                            <h3>No Scores Yet!</h3>

                            <p>
                                Your learning journey starts with your
                                first quiz. Create one and track your progress.
                            </p>

                            <button onClick={() => navigate("/quiz-generator")}>
                                ✨ Create My First Quiz
                            </button>

                        </div>
                    )}

                    {!loading && !error && scores.length > 0 && (
                        <div className="scores-grid">

                            {scores.map((item) => (

                                <article className="score-card" key={item._id}>

                                    <div className="score-card-top">
                                        <span>📝</span>
                                        <span className="score-completed">
                                            Completed ✓
                                        </span>
                                    </div>

                                    <h3>
                                        {item.quizId?.title || "Quiz"}
                                    </h3>

                                    <p className="score-subject">
                                        📚 {item.quizId?.subject || "General"}
                                    </p>

                                    <div className="score-divider"></div>

                                    <div className="score-details">

                                        <div>
                                            <span>Correct Answers</span>
                                            <strong>
                                                {item.correctAnswers} / {item.totalQuestions}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Percentage</span>
                                            <strong className="score-percentage">
                                                {item.percentage}%
                                            </strong>
                                        </div>

                                    </div>

                                    <div className="score-date">
                                        📅 {item.createdAt
                                            ? new Date(item.createdAt).toLocaleDateString()
                                            : "Date unavailable"}
                                    </div>

                                </article>

                            ))}

                        </div>
                    )}

                </section>

                <footer className="scores-footer">
                    Keep learning, keep blooming! 🌷
                </footer>

            </main>
        </div>
    );
}

export default MyScores;
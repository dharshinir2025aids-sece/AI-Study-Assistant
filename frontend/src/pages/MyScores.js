import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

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

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>My Quiz Scores</h1>

                <button onClick={() => navigate("/dashboard")}>
                    Dashboard
                </button>
            </header>

            <main className="dashboard-content">
                <h2>My Performance</h2>
                <p>Track your quiz results and learning progress.</p>

                {loading && <p>Loading scores...</p>}

                {error && <p className="error">{error}</p>}

                {!loading && !error && scores.length === 0 && (
                    <div className="dashboard-card">
                        <h3>No Scores Yet</h3>
                        <p>Complete a quiz to see your scores here.</p>

                        <button onClick={() => navigate("/quiz-generator")}>
                            Generate Quiz
                        </button>
                    </div>
                )}

                {!loading && scores.length > 0 && (
                    <div className="dashboard-cards">
                        {scores.map((item) => (
                            <div className="dashboard-card" key={item._id}>
                                <h3>
                                    {item.quizId?.title || "Quiz"}
                                </h3>

                                <p>
                                    Subject: {item.quizId?.subject || "N/A"}
                                </p>

                                <h2>
                                    {item.correctAnswers} / {item.totalQuestions}
                                </h2>

                                <p>
                                    Percentage: {item.percentage}%
                                </p>

                                <p>
                                    Date:{" "}
                                    {item.createdAt
                                        ? new Date(item.createdAt).toLocaleDateString()
                                        : "N/A"}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

export default MyScores;
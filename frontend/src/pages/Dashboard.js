import React from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <h1>AI Study Assistant</h1>
                <button onClick={handleLogout}>Logout</button>
            </header>

            <main className="dashboard-content">

                <h2>Welcome, {user.name || "Student"}!</h2>
                <p>Your personal AI-powered learning space.</p>

                <div className="dashboard-cards">

                    <div
                        className="dashboard-card"
                        onClick={() => navigate("/study-notes")}
                        style={{ cursor: "pointer" }}
                    >
                        <h3>Study Notes</h3>
                        <p>Create and manage your study notes.</p>
                        <button onClick={() => navigate("/study-notes")}>
                            Open Notes
                        </button>
                    </div>

                    <div
                        className="dashboard-card"
                        onClick={() => navigate("/quiz-generator")}
                        style={{ cursor: "pointer" }}
                    >
                        <h3>AI Quiz Generator</h3>
                        <p>Generate quizzes from your study notes.</p>
                        <button onClick={() => navigate("/quiz-generator")}>
                            Generate Quiz
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Ask AI</h3>
                        <p>Ask questions based on your notes.</p>
                    </div>

                    <div className="dashboard-card">
                        <h3>My Scores</h3>
                        <p>Track your quiz performance.</p>
                    </div>

                </div>

            </main>
        </div>
    );
}

export default Dashboard;
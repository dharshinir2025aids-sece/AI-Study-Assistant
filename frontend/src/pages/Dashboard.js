import React from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const features = [
        {
            icon: "📚",
            title: "Study Notes",
            description: "Create, organize and manage all your study materials.",
            button: "Open Notes",
            path: "/study-notes",
            color: "notes-feature"
        },
        {
            icon: "📝",
            title: "AI Quiz Generator",
            description: "Practice your subjects with quizzes from your notes.",
            button: "Create Quiz",
            path: "/quiz-generator",
            color: "quiz-feature"
        },
        {
            icon: "🤖",
            title: "Ask AI",
            description: "Ask your doubts and understand topics from your notes.",
            button: "Ask Questions",
            path: "/ask-ai",
            color: "ai-feature"
        },
        {
            icon: "🏆",
            title: "My Scores",
            description: "View your quiz results and track your progress.",
            button: "View Scores",
            path: "/my-scores",
            color: "scores-feature"
        }
    ];

    return (
        <div className="study-dashboard">

            <nav className="study-navbar">
                <div className="study-brand">
                    <span>✿</span>
                    StudyBloom
                </div>

                <button
                    className="study-logout"
                    onClick={handleLogout}
                >
                    Logout ↗
                </button>
            </nav>

            <main className="study-dashboard-main">

                <section className="study-welcome">
                    <div>
                        <span className="study-welcome-tag">
                            YOUR PERSONAL LEARNING SPACE ✨
                        </span>

                        <h1>
                            Hey, {user.name || "Student"}! 🌷
                        </h1>

                        <h2>Ready to learn something new today?</h2>

                        <p>
                            Your little study corner is ready.
                            Explore your notes, practice quizzes and learn with AI!
                        </p>
                    </div>

                    <div className="study-welcome-illustration">
                        📖
                        <span>✨</span>
                        <span>🌸</span>
                    </div>
                </section>

                <section className="study-features-section">

                    <div className="study-section-heading">
                        <div>
                            <h2>Explore Your Learning Space</h2>
                            <p>Everything you need to study smarter.</p>
                        </div>
                    </div>

                    <div className="study-feature-grid">

                        {features.map((feature) => (
                            <article
                                className={`study-feature-card ${feature.color}`}
                                key={feature.title}
                            >
                                <div className="study-feature-icon">
                                    {feature.icon}
                                </div>

                                <h3>{feature.title}</h3>

                                <p>{feature.description}</p>

                                <button
                                    onClick={() => navigate(feature.path)}
                                >
                                    {feature.button} →
                                </button>
                            </article>
                        ))}

                    </div>
                </section>

                <section className="study-motivation">
                    <span>💜</span>
                    <div>
                        <h3>A little reminder for you!</h3>
                        <p>
                            Every expert was once a beginner.
                            Keep learning, keep growing!
                        </p>
                    </div>
                    <span>🌷</span>
                </section>

                <footer className="study-dashboard-footer">
                    Made with love for curious minds ✨
                </footer>

            </main>
        </div>
    );
}

export default Dashboard;
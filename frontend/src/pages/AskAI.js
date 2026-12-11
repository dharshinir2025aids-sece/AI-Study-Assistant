import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./AskAI.css";

function AskAI() {
    const navigate = useNavigate();

    const [notes, setNotes] = useState([]);
    const [selectedNote, setSelectedNote] = useState("");
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const response = await API.get("/notes");
            const savedNotes = response.data.notes || [];

            setNotes(savedNotes);

            if (savedNotes.length > 0) {
                setSelectedNote(savedNotes[0]._id);
            }
        } catch (err) {
            setError("Unable to load your notes. Please try again.");
        } finally {
            setFetching(false);
        }
    };

    const handleAskAI = async (e) => {
        e.preventDefault();

        if (!selectedNote) {
            setError("Please select a study note.");
            return;
        }

        if (!question.trim()) {
            setError("Please enter your question.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setAnswer("");

            const response = await API.post(
                `/notes/${selectedNote}/ask`,
                { question: question.trim() }
            );

            setAnswer(response.data.answer || "No answer received.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "AI is currently unavailable. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="askai-page">

            <nav className="askai-navbar">
                <div className="askai-brand">
                    <span className="askai-logo">✿</span>
                    <span>StudyBloom</span>
                </div>

                <button
                    className="askai-dashboard-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Dashboard
                </button>
            </nav>

            <main className="askai-main">

                <div className="askai-heading">
                    <span className="askai-tag">YOUR AI STUDY COMPANION ✨</span>

                    <h1>Ask anything,</h1>
                    <h1 className="askai-gradient-text">
                        learn everything!
                    </h1>

                    <p>
                        Have a doubt? Don't worry! Select your notes
                        and let your AI study buddy help you.
                    </p>
                </div>

                <section className="askai-card">

                    <div className="askai-card-heading">
                        <div className="askai-bot-icon">🤖</div>

                        <div>
                            <h2>Your Study Buddy</h2>
                            <p>Here to make learning easier 💜</p>
                        </div>
                    </div>

                    {fetching ? (
                        <div className="askai-empty">
                            <p>Loading your study notes... 📚</p>
                        </div>
                    ) : notes.length === 0 ? (
                        <div className="askai-empty">
                            <div className="askai-empty-icon">📚</div>
                            <h3>No notes found!</h3>
                            <p>Create your first study note to start asking questions.</p>

                            <button
                                onClick={() => navigate("/study-notes")}
                                className="askai-primary-btn"
                            >
                                + Create Study Notes
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleAskAI}>

                            <label className="askai-label">
                                📖 Choose your study notes
                            </label>

                            <select
                                className="askai-select"
                                value={selectedNote}
                                onChange={(e) => setSelectedNote(e.target.value)}
                            >
                                {notes.map((note) => (
                                    <option key={note._id} value={note._id}>
                                        {note.title} - {note.subject}
                                    </option>
                                ))}
                            </select>

                            <label className="askai-label">
                                💭 What's on your mind?
                            </label>

                            <textarea
                                className="askai-textarea"
                                rows="5"
                                placeholder="Ask your question here... For example: Explain functions in Python in simple words."
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                            />

                            {error && (
                                <div className="askai-error">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="askai-primary-btn"
                                disabled={loading}
                            >
                                {loading ? "Thinking... ✨" : "Ask My Study Buddy ✨"}
                            </button>

                        </form>
                    )}

                    {loading && (
                        <div className="askai-thinking">
                            <span>🤔</span>
                            Your study buddy is thinking...
                        </div>
                    )}

                    {answer && (
                        <div className="askai-answer">
                            <div className="askai-answer-title">
                                <span>💜</span>
                                <h3>Your Answer</h3>
                            </div>

                            <div className="askai-answer-text">
                                {answer}
                            </div>

                            <p className="askai-answer-footer">
                                Keep learning, you're doing great! 🌷
                            </p>
                        </div>
                    )}

                </section>

                <p className="askai-footer">
                    Made for curious minds 💜 Keep learning, keep growing!
                </p>

            </main>
        </div>
    );
}

export default AskAI;
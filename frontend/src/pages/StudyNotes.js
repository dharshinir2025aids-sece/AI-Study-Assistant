import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./StudyNotes.css";

function StudyNotes() {
    const navigate = useNavigate();

    const [notes, setNotes] = useState([]);
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [content, setContent] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const response = await API.get("/notes");
            setNotes(response.data.notes || []);
        } catch (err) {
            setError("Unable to load notes. Please try again.");
        } finally {
            setFetching(false);
        }
    };

    const resetForm = () => {
        setTitle("");
        setSubject("");
        setContent("");
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim() || !subject.trim() || !content.trim()) {
            setError("Please fill in all fields.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const noteData = {
                title: title.trim(),
                subject: subject.trim(),
                content: content.trim()
            };

            if (editingId) {
                await API.put(`/notes/${editingId}`, noteData);
                setSuccess("Your note has been updated successfully! ✨");
            } else {
                await API.post("/notes", noteData);
                setSuccess("Your new study note has been saved! 📚");
            }

            resetForm();
            await fetchNotes();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save note. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (note) => {
        setTitle(note.title);
        setSubject(note.subject);
        setContent(note.content);
        setEditingId(note._id);
        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this note?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/notes/${id}`);
            setSuccess("Note deleted successfully!");
            setError("");

            if (editingId === id) {
                resetForm();
            }

            await fetchNotes();

        } catch (err) {
            setError("Unable to delete note. Please try again.");
        }
    };

    return (
        <div className="notes-page">

            <nav className="notes-navbar">
                <div className="notes-brand">
                    <span>✿</span>
                    StudyBloom
                </div>

                <button
                    className="notes-dashboard-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Dashboard
                </button>
            </nav>

            <main className="notes-main">

                <section className="notes-heading">
                    <span className="notes-tag">
                        YOUR LITTLE STUDY CORNER 🌷
                    </span>

                    <h1>
                        Organize your
                        <span> learning!</span>
                    </h1>

                    <p>
                        Write your thoughts, save your lessons and
                        keep all your study notes in one place.
                    </p>
                </section>

                <section className="notes-form-card">

                    <div className="notes-form-heading">
                        <div className="notes-icon">📚</div>

                        <div>
                            <h2>
                                {editingId ? "Edit Your Note" : "Create New Note"}
                            </h2>

                            <p>
                                Every little note brings you closer to your goals!
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <label>📝 Note Title</label>

                        <input
                            type="text"
                            placeholder="Example: Python Basics"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />

                        <label>📖 Subject</label>

                        <input
                            type="text"
                            placeholder="Example: Computer Science"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />

                        <label>💭 Your Study Content</label>

                        <textarea
                            rows="6"
                            placeholder="Write your study notes here..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />

                        {error && (
                            <div className="notes-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="notes-success">
                                {success}
                            </div>
                        )}

                        <div className="notes-form-buttons">

                            <button
                                type="submit"
                                className="notes-save-btn"
                                disabled={loading}
                            >
                                {loading
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Note ✨"
                                        : "Save My Note ✨"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="notes-cancel-btn"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>
                            )}

                        </div>

                    </form>
                </section>

                <section className="notes-list-section">

                    <div className="notes-list-heading">
                        <div>
                            <h2>My Study Notes 🌸</h2>
                            <p>Your saved learning materials.</p>
                        </div>

                        <span className="notes-count">
                            {notes.length} Notes
                        </span>
                    </div>

                    {fetching && (
                        <p className="notes-message">Loading your notes...</p>
                    )}

                    {!fetching && notes.length === 0 && (
                        <div className="notes-empty">
                            <div>🌷</div>
                            <h3>Your notebook is waiting!</h3>
                            <p>Create your first study note above.</p>
                        </div>
                    )}

                    {!fetching && notes.length > 0 && (
                        <div className="notes-grid">

                            {notes.map((note) => (
                                <article
                                    className="notes-item"
                                    key={note._id}
                                >

                                    <div className="notes-item-top">
                                        <span className="notes-subject">
                                            {note.subject}
                                        </span>

                                        <span className="notes-book-icon">
                                            📒
                                        </span>
                                    </div>

                                    <h3>{note.title}</h3>

                                    <p className="notes-content">
                                        {note.content}
                                    </p>

                                    <div className="notes-item-actions">

                                        <button
                                            className="notes-edit-btn"
                                            onClick={() => handleEdit(note)}
                                        >
                                            ✏️ Edit
                                        </button>

                                        <button
                                            className="notes-delete-btn"
                                            onClick={() => handleDelete(note._id)}
                                        >
                                            🗑 Delete
                                        </button>

                                    </div>

                                </article>
                            ))}

                        </div>
                    )}

                </section>

                <footer className="notes-footer">
                    Small notes, big dreams! Keep learning 💜
                </footer>

            </main>
        </div>
    );
}

export default StudyNotes;
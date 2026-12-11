import React, { useEffect, useState } from "react";
import API from "../services/api";
import "./StudyNotes.css";

function StudyNotes() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        subject: "",
        content: ""
    });

    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            setLoading(true);

            const response = await API.get("/notes");

            setNotes(response.data.notes || []);
            setError("");

        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load notes"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await API.put(`/notes/${editingId}`, formData);
                alert("Note updated successfully!");
            } else {
                await API.post("/notes", formData);
                alert("Note created successfully!");
            }

            setFormData({
                title: "",
                subject: "",
                content: ""
            });

            setEditingId(null);
            fetchNotes();

        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to save note"
            );
        }
    };

    const handleEdit = (note) => {
        setEditingId(note._id);

        setFormData({
            title: note.title,
            subject: note.subject,
            content: note.content
        });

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

            alert("Note deleted successfully!");

            fetchNotes();

        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete note"
            );
        }
    };

    const handleCancel = () => {
        setEditingId(null);

        setFormData({
            title: "",
            subject: "",
            content: ""
        });
    };

    return (
        <div className="notes-page">

            <div className="notes-header">
                <h1>Study Notes</h1>
                <p>Create, manage and organize your study materials.</p>
            </div>

            <div className="notes-form-card">

                <h2>
                    {editingId ? "Update Note" : "Create New Note"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        name="title"
                        placeholder="Enter note title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="subject"
                        placeholder="Enter subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        name="content"
                        placeholder="Write your study notes here..."
                        value={formData.content}
                        onChange={handleChange}
                        rows="7"
                        required
                    />

                    <button type="submit">
                        {editingId ? "Update Note" : "Save Note"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={handleCancel}
                        >
                            Cancel
                        </button>
                    )}

                </form>
            </div>

            {error && (
                <p className="notes-error">{error}</p>
            )}

            <div className="notes-list">

                <h2>My Notes</h2>

                {loading ? (
                    <p>Loading notes...</p>
                ) : notes.length === 0 ? (
                    <p>No notes available. Create your first note!</p>
                ) : (

                    <div className="notes-grid">

                        {notes.map((note) => (

                            <div className="note-card" key={note._id}>

                                <h3>{note.title}</h3>

                                <span className="note-subject">
                                    {note.subject}
                                </span>

                                <p>{note.content}</p>

                                <div className="note-actions">

                                    <button
                                        onClick={() => handleEdit(note)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-button"
                                        onClick={() => handleDelete(note._id)}
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}

export default StudyNotes;
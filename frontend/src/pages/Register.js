import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Register.css";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            await API.post("/auth/register", formData);

            setSuccess("Registration successful! Redirecting to login...");

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            <div className="register-decoration register-decoration-one"></div>
            <div className="register-decoration register-decoration-two"></div>

            <div className="register-card">

                <div className="register-logo">
                    🌸
                </div>

                <h1>StudyBloom</h1>

                <p className="register-subtitle">
                    Start your beautiful learning journey ✨
                </p>

                <div className="register-welcome">
                    <h2>Create Your Account</h2>
                    <p>Join StudyBloom and make learning fun!</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="register-input-group">
                        <label>Full Name</label>

                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="register-input-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="register-input-group">
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Create password (minimum 8 characters)"
                            value={formData.password}
                            onChange={handleChange}
                            minLength="8"
                            required
                        />

                        <small>Password must contain at least 8 characters.</small>
                    </div>

                    {error && (
                        <p className="register-error">{error}</p>
                    )}

                    {success && (
                        <p className="register-success">{success}</p>
                    )}

                    <button
                        type="submit"
                        className="register-button"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create Account ✨"}
                    </button>

                </form>

                <div className="register-divider">
                    <span>Already a member?</span>
                </div>

                <p className="register-login">
                    Already have an account?{" "}
                    <Link to="/login">Login here</Link>
                </p>

                <p className="register-footer">
                    Made for curious minds 💜
                </p>

            </div>
        </div>
    );
}

export default Register;
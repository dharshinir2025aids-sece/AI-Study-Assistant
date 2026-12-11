import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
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
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            navigate("/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-decoration decoration-one"></div>
            <div className="login-decoration decoration-two"></div>

            <div className="login-card">

                <div className="login-logo">
                    🌷
                </div>

                <h1>StudyBloom</h1>

                <p className="login-subtitle">
                    Your little space to learn and grow ✨
                </p>

                <div className="login-welcome">
                    <h2>Welcome Back!</h2>
                    <p>Continue your learning journey with us.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="login-input-group">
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

                    <div className="login-input-group">
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {error && (
                        <p className="login-error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login to StudyBloom ✨"}
                    </button>

                </form>

                <div className="login-divider">
                    <span>New to StudyBloom?</span>
                </div>

                <p className="login-register">
                    Don't have an account?{" "}
                    <Link to="/register">Create Account</Link>
                </p>

                <p className="login-footer">
                    Made for curious minds 💜
                </p>

            </div>
        </div>
    );
}

export default Login;
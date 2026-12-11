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
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log("LOGIN BUTTON CLICKED");

        setError("");
        setLoading(true);

        try {
            console.log("Sending login request...");

            const response = await API.post("/auth/login", {
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            console.log("Login response received:", response.status);

            const token = response.data.token;

            if (!token) {
                throw new Error("Login response did not contain an authentication token.");
            }

            localStorage.setItem("token", token);

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user || {})
            );

            console.log("Login successful. Redirecting to dashboard...");

            navigate("/dashboard", { replace: true });

        } catch (err) {
            console.error("LOGIN ERROR:", err);

            if (err.response) {
                setError(
                    err.response.data?.message ||
                    `Login failed. Server returned ${err.response.status}.`
                );
            } else if (err.request) {
                setError(
                    "Unable to connect to the server. Please check the backend connection."
                );
            } else {
                setError(
                    err.message || "Login failed. Please try again."
                );
            }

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
                        <label htmlFor="email">
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="login-input-group">
                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            id="password"
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <p className="login-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Logging in..."
                            : "Login to StudyBloom ✨"}
                    </button>

                </form>

                <div className="login-divider">
                    <span>New to StudyBloom?</span>
                </div>

                <p className="login-register">
                    Don't have an account?{" "}
                    <Link to="/register">
                        Create Account
                    </Link>
                </p>

                <p className="login-footer">
                    Made for curious minds 💜
                </p>

            </div>
        </div>
    );
}

export default Login;
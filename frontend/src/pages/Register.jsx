
import { useState } from "react";
import api from "../services/api";
import "./Auth.css";

function Register({ onSwitchToLogin }) {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.post("/api/auth/register", {
                username,
                email,
                password
            });

            setSuccess("Account created successfully! You can now login.");
            setUsername("");
            setEmail("");
            setPassword("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <span className="auth-brand-icon">S</span>
                    <span>SnapSeat</span>
                </div>

                <h1>Create Account</h1>
                <p className="auth-subtitle">
                    Join SnapSeat and book your favourite movies.
                </p>

                <form onSubmit={handleRegister}>
                    <label>Username</label>
                    <input
                        type="text"
                        placeholder="Enter your username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        maxLength={50}
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        maxLength={72}
                        required
                    />

                    {error && <p className="auth-error">{String(error)}</p>}
                    {success && <p className="auth-success">{success}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating Account..." : "Sign Up"}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account?{" "}
                    <span onClick={onSwitchToLogin}>Login</span>
                </p>
            </div>
        </div>
    );
}

export default Register;

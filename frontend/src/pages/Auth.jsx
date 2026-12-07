
import { useState } from "react";
import api from "../services/api";
import "./Auth.css";

function Auth({ onLoginSuccess, initialMode = "login" }) {
    const [isSignup, setIsSignup] = useState(initialMode === "signup");
    const [adminLogin, setAdminLogin] = useState(false);

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const switchMode = (signup) => {
        setIsSignup(signup);
        setAdminLogin(false);
        setError("");
        setSuccess("");
        setPassword("");
    };

    const switchAdminMode = (isAdmin) => {
        setAdminLogin(isAdmin);
        setError("");
        setSuccess("");
        setPassword("");
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.post("/api/auth/login", {
                email,
                password,
                adminLogin
            });

            localStorage.setItem("token", response.data);
            onLoginSuccess?.(adminLogin ? "ADMIN" : "USER");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Invalid email or password."
            );
        } finally {
            setLoading(false);
        }
    };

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

            setUsername("");
            setPassword("");
            switchMode(false);
            setSuccess("Account created successfully! You can now login.");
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
            <div className={`auth-card ${isSignup ? "show-signup" : ""}`}>

                <div className="auth-brand">
                    <span className="auth-brand-icon">S</span>
                    <span>SnapSeat</span>
                </div>

                {!adminLogin && (
                    <div className="auth-tabs">
                        <button
                            type="button"
                            className={!isSignup ? "active" : ""}
                            onClick={() => switchMode(false)}
                        >
                            Login
                        </button>

                        <button
                            type="button"
                            className={isSignup ? "active" : ""}
                            onClick={() => switchMode(true)}
                        >
                            Sign Up
                        </button>
                    </div>
                )}

                <div className="auth-viewport">
                    <div className="auth-track">

                        <div className="auth-panel">
                            <h1>
                                {adminLogin ? "Admin Login" : "Welcome Back!"}
                            </h1>

                            <p className="auth-subtitle">
                                {adminLogin
                                    ? "Login to manage your SnapSeat platform."
                                    : "Book your favourite movies and shows."}
                            </p>

                            <form onSubmit={handleLogin}>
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
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                {error && (
                                    <p className="auth-error">{String(error)}</p>
                                )}

                                {success && (
                                    <p className="auth-success">{success}</p>
                                )}

                                <button type="submit" disabled={loading}>
                                    {loading
                                        ? "Logging in..."
                                        : adminLogin
                                            ? "Login as Admin"
                                            : "Login"}
                                </button>
                            </form>

                            <p className="auth-switch">
                                {adminLogin ? "Not an admin? " : "Are you an admin? "}
                                <span onClick={() => switchAdminMode(!adminLogin)}>
                                    {adminLogin ? "User Login" : "Login as Admin"}
                                </span>
                            </p>
                        </div>

                        <div className="auth-panel">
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

                                {error && (
                                    <p className="auth-error">{String(error)}</p>
                                )}

                                <button type="submit" disabled={loading}>
                                    {loading ? "Creating Account..." : "Sign Up"}
                                </button>
                            </form>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Auth;

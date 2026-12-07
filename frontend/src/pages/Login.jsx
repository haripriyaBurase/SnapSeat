
import { useState } from "react";
import api from "../services/api";
import "./Auth.css";

function Login({ onLoginSuccess, onSwitchToSignup }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [adminLogin, setAdminLogin] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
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

    const switchLoginMode = () => {
        setAdminLogin(!adminLogin);
        setError("");
        setPassword("");
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <span className="auth-brand-icon">S</span>
                    <span>SnapSeat</span>
                </div>

                <h1>{adminLogin ? "Admin Login" : "Welcome Back!"}</h1>

                <p className="auth-subtitle">
                    {adminLogin
                        ? "Login to manage your SnapSeat platform."
                        : "Login to continue your movie experience."}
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

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Logging in..."
                            : adminLogin
                                ? "Login as Admin"
                                : "Login"}
                    </button>
                </form>

                {adminLogin ? (
                    <p className="auth-switch">
                        Not an admin?{" "}
                        <span onClick={switchLoginMode}>
                            Back to User Login
                        </span>
                    </p>
                ) : (
                    <>
                        <p className="auth-switch">
                            Don't have an account?{" "}
                            <span onClick={onSwitchToSignup}>Sign Up</span>
                        </p>

                        <p className="auth-switch">
                            Are you an admin?{" "}
                            <span onClick={switchLoginMode}>
                                Login as Admin
                            </span>
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}

export default Login;

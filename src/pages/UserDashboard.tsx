// Dashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("No token found. Please login.");
      setLoading(false);
      window.location.href = "/login";
      return;
    }

    axios
      .get("http://localhost:5000/api/users/verify", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => {
        setUser(res.data.user);
        setLoading(false);
        if (res.data.user.type === 4) {
          window.location.href = "/admin"
        }
      })
      .catch((err) => {
        setError("Session expired or invalid token. Please login again.");
        setLoading(false);
        localStorage.removeItem("token");
        window.location.href = "/login";
      });

  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Welcome to Dashboard</h1>
      <p>
        Logged in as <b>{user.email}</b> (Type: {user.type})
      </p>
      <button
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }}
      >
        Logout
      </button>
    </div>
  );
}
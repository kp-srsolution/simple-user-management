import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const AdminDashboard = () => {

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
    }
  }, []);

  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const userTypes = {
    1: "User",
    2: "Supervisor",
    3: "Manager",
    4: "Admin"
  };

  const fetchUsers = async (type) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/users/all`, {
        params: { type },
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      setUsers([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers(filter);
  }, [filter]);

  return (
    <div className="main-container">
      <nav className="admin-nav-bar">
        <div className="admin-nav-content-container">
          <h2>Admin Dashboard</h2>
          <h4 style={{ color: "red" }} onClick={() => {
            localStorage.clear();
            window.location.href = "/login";
          }}>LOGOUT</h4>
        </div>
      </nav>
      <div className="admin-container">


        <label style={{ marginRight: "10px" }}>Filter by Role:</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: "5px", width: "100px" }}
        >
          <option value="all">All</option>
          <option value="1">User</option>
          <option value="2">Supervisor</option>
          <option value="3">Manager</option>
          <option value="4">Admin</option>
        </select>

        {loading ? (
          <p style={{ marginTop: "20px" }}>Loading users...</p>
        ) : (
          <table
            border="1"
            cellPadding="10"
            style={{ marginTop: "20px", borderCollapse: "collapse" }}
          >
            <thead>
              <tr>
                <th>ID</th>
                <th>Firstname</th>
                <th>Lastname</th>
                <th>Email</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.firstname}</td>
                    <td>{u.lastname}</td>
                    <td>{u.email}</td>
                    <td>{userTypes[u.type]}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
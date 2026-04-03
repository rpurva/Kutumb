import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import axios from "axios";
import "./AdminComplaints.css";

function AdminComplaints() {
  const token = localStorage.getItem("token");
  const userRole = "admin";

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/complaints",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setComplaints(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching complaints", err);
        setComplaints([]);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `http://localhost:5000/api/complaints/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setComplaints((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status } : c))
      );

      setMessage("Status updated successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Failed to update status", err);
      setMessage("Failed to update status");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div>
      <Navbar userRole={userRole} />

      <div className="complaint-container">
        <h3 className="comp">🛠 Manage Complaints</h3>

        {/* Success / Error Message */}
        {message && (
          <div
            className={`alert ${
              message.includes("Failed") ? "alert-danger" : "alert-success"
            }`}
          >
            {message}
          </div>
        )}

        {/* Search + Filter */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <input
            type="text"
            placeholder="Search complaints..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control w-50"
          />
          <select
            className="form-select w-25"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="d-flex justify-content-center my-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : complaints.length === 0 ? (
          <p className="text-center text-muted mt-3">No complaints found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle shadow-sm">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints
                  .filter((c) =>
                    c.description.toLowerCase().includes(search.toLowerCase())
                  )
                  .filter((c) => (filter ? c.status === filter : true))
                  .map((c) => (
                    <tr
                      key={c._id}
                      className={
                        c.status === "Pending"
                          ? "table-danger"
                          : c.status === "In Progress"
                          ? "table-warning"
                          : ""
                      }
                    >
                      <td>{c.user?.name || c.user?.email}</td>
                      <td>{c.category}</td>
                      <td>{c.description}</td>
                      <td>
                        <span
                          className={
                            c.status === "Resolved"
                              ? "badge bg-success"
                              : c.status === "In Progress"
                              ? "badge bg-warning text-dark"
                              : "badge bg-danger"
                          }
                        >
                          {c.status}
                        </span>
                      </td>
                      <td>
                        <select
                          value={c.status}
                          onChange={(e) =>
                            updateStatus(c._id, e.target.value)
                          }
                          className="form-select"
                        >
                          <option>Pending</option>
                          <option>In Progress</option>
                          <option>Resolved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminComplaints;
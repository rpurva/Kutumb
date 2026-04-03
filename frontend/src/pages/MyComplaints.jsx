import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./Complaints.css";

function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/complaints/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setComplaints(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching complaints:", err);
      }
    };

    fetchComplaints();
  }, []);

  
  return (
    <div> <Navbar userRole="admin" />
  <div className="complaints-view-wrapper">
    <div className="view-header">
      <h3 className="cultural-title">Complaints History</h3>
      <p className="subtitle">Track and monitor the status of your reported issues</p>
    </div>

    {complaints.length === 0 ? (
      <div className="empty-state">
        <span className="empty-icon">🍃</span>
        <p>No complaints found. Your surroundings are peaceful!</p>
      </div>
    ) : (
      <div className="complaints-grid">
        {complaints.map((c) => (
          <div className="complaint-card" key={c._id}>
            <div className="card-top">
              <span className="category-tag">{c.category}</span>
              <span className={`status-pill ${c.status.toLowerCase().replace(" ", "-")}`}>
                {c.status}
              </span>
            </div>
            
            <div className="card-body">
              <h5>{c.category} Issue</h5>
              <p>{c.description}</p>
            </div>

            <div className="card-footer">
              <span className="date-posted">Posted on: {new Date().toLocaleDateString()}</span>
              <button className="view-details-btn">View Thread →</button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
  </div>
);
}

export default MyComplaints;

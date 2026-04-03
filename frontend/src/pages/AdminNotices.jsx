import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./AdminNotices.css";

function AdminNotices() {
  const token = localStorage.getItem("token");
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  // Fetch notices from API
  const fetchNotices = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notices", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotices(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setMessage("Failed to load notices.");
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  // Post new notice
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      setMessage("Please fill all fields.");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/notices",
        { title, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotices([res.data, ...notices]);
      setTitle("");
      setDescription("");
      setMessage("Notice posted successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setMessage("Failed to post notice.");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // Delete notice
  const deleteNotice = async (id) => {
    if (!window.confirm("Delete this notice?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/notices/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotices(notices.filter((n) => n._id !== id));
      setMessage("Notice deleted successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setMessage("Failed to delete notice.");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <>
      <Navbar userRole="admin" />

      <div className="notice-container">
        <h2 className="dashboard-title">📢 Notice Board</h2>

        {/* Success/Error Message */}
        {message && (
          <div
            className={`alert ${
              message.includes("Failed") ? "alert-danger" : "alert-success"
            }`}
          >
            {message}
          </div>
        )}

        {/* Post Notice Form */}
        <form onSubmit={handleSubmit} className="notice-form">
          <input
            className="notice-input"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            className="notice-input"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <button className="notice-btn">Post Notice</button>
        </form>

        {/* Notices List */}
        {notices.length === 0 ? (
          <div className="empty-state">
            <p>No notices posted yet.</p>
          </div>
        ) : (
          <div className="notice-list">
            {notices.map((n) => (
              <div key={n._id} className="notice-card">
                <div className="notice-content">
                  <h5>{n.title}</h5>
                  <p>{n.description}</p>
                  <small>
                    Posted on: {new Date(n.createdAt).toLocaleString()}
                  </small>
                </div>

                <button
                  className="notice-delete-btn"
                  onClick={() => deleteNotice(n._id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default AdminNotices;
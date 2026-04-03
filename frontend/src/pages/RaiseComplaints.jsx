import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Complaints.css";


function RaiseComplaint() {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!category || !description) {
      setMessage({ text: "Please fill all fields", type: "danger" });
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/complaints",
        { category, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ text: "Complaint submitted successfully!", type: "success" });
      setCategory("");
      setDescription("");

      setTimeout(() => navigate("/my-complaints"), 1500);
    } catch (err) {
      console.error(err);
      setMessage({ text: "Error submitting complaint", type: "danger" });
    }
  };

  return (
  <div>
      <Navbar userRole="user" />
    <div className="complaints-container">
     
      <div className="complaints-card">
        <h3>Raise a Complaint</h3>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Enter complaint category"
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your complaint"
          />

          <button type="submit">Submit Complaint</button>
        </form>
      </div>
    </div>
  </div>
  );
}

export default RaiseComplaint;

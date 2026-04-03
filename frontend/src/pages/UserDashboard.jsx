import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import authServices from "../services/authServices";
import axios from "axios";
import "./userdashboard.css";
import { FaCreditCard } from "react-icons/fa";



function UserDashboard() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    flatNumber: "",
    wing: "",
    role: "",
  });
  const [notices, setNotices] = useState([]);
  const [noticeError, setNoticeError] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    // Fetch user profile
    authServices
      .getMyProfile()
      .then((data) => setUser(data))
      .catch((err) => console.error("Failed to fetch profile:", err));

    // Fetch notices
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notices", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotices(res.data.slice(0, 3)); // show latest 3
      setNoticeError("");
    } catch (err) {
      console.error("Failed to fetch notices:", err);
      setNoticeError("Failed to load notices");
    }
  };

  const { name, email, wing, flatNumber, role } = user;

  return (
    <div className="dashpagee">
      
      <div className="dashpage">
  <Navbar userRole={role} />
      

      <div className="container mt-4">
        {/* Welcome Section */}
        <div className="dashboard-header">
          <h2 >
            Welcome <span>{name || email || "Resident"}</span>
          </h2>
          {/* <p>Manage your society activities from one place</p> */}
        </div>

        {/* Quick Action Cards */}
        <div className="dashboard-actions grid">
          <div className="action-card highlight">
            <h4>🏠</h4>
          <p>Wing & Flat</p>
           <strong>{wing ? wing : ""} - {flatNumber ? flatNumber : "Not Assigned"}</strong>
        </div>

          <Link to="/profile" className="action-card">
            <h4>👤</h4>
            <p>My Profile</p>
          </Link>
          <Link to="/my-maintenance" className="action-card">
            <h4>💳</h4>
            <p>Maintenance</p>
         </Link>
         <Link to="/facility-booking" className="action-card">
            <h4>📝</h4>
            <p>Book Facility</p>
          </Link>

          <Link to="/complaints/new" className="action-card">
            <h4>➕</h4>
            <p>Raise Complaint</p>
          </Link>

          <Link to="/my-complaints" className="action-card">
            <h4>!!</h4>
            <p>My Complaints</p>
          </Link>
          {/* <Link to="/user-parking" className="action-card">
            <h4>🅿️</h4>
            <p>Parking</p>
          </Link> */}
       
        </div>
<p></p>
        {/* 🔔 NOTICE BOARD SECTION */}
        <div className="notice-section">
          <div className="notice-header">
            <h4>🔔Notices</h4>
            <Link to="/notices">View All</Link>
          </div>

          {noticeError ? (
            <p className="text-muted">{noticeError}</p>
          ) : notices.length === 0 ? (
            <p className="text-muted">No notices available</p>
          ) : (
            notices.map((notice) => (
              <div key={notice._id} className="notice-card">
                <h6>{notice.title}</h6>
                <p>{notice.description}</p>
                <small>{new Date(notice.createdAt).toLocaleDateString()}</small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
    </div>
  );
}

export default UserDashboard;
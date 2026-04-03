import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import axios from "axios";
import "./AdminDashboard.css"; 

function AdminDashboard() {
  const userRole = "admin";
  const token = localStorage.getItem("token");

  const [stats, setStats] = useState({
    residents: 0,
    complaints: 0,
    notices: 0, 
    maintenance: 0,
    facility: 0,
    visitor:0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersRes = await axios.get("http://localhost:5000/api/users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const complaintsRes = await axios.get(
          "http://localhost:5000/api/complaints",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const noticesRes = await axios.get(
          "http://localhost:5000/api/notices",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const maintenanceRes = await axios.get(
          "http://localhost:5000/api/maintenance",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const facilityRes = await axios.get(
          "http://localhost:5000/api/facilities",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const residentsList = usersRes.data.filter((u) => u.role === "resident");
        const VisitorRes = await axios.get(
          "http://localhost:5000/api/visitors",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // const ParkingRes = await axios.get(
        //   "http://localhost:5000/api/parking/admin/slots",
        //   { headers: { Authorization: `Bearer ${token}` } }
        // );

        setStats({
          residents: residentsList.length,
          complaints: complaintsRes.data.length,
          notices: noticesRes.data.length, 
          maintenance: maintenanceRes.data.length,
          facility: facilityRes.data.length,
          visitor: VisitorRes.data.length,
          // parking:ParkingRes.data.length,
          
        });
      } catch (err) {
        console.error("Failed to load data:", err);
      }
    };

    fetchData();
  }, [token]);

  return (
  <div className="admindash">
    <Navbar userRole={userRole} />

    <div className="dashboard-container">

      <h2 className="dashboard-title">🏠 Admin Dashboard</h2>

      {/* Stats Grid */}
      <div className="stats-grid">

        <Link to="/admin-users" className="stat-card">
          <h5>Residents</h5>
          <p>{stats.residents}</p>
        </Link>

        <Link to="/admin-complaints" className="stat-card">
          <h5>Complaints</h5>
          <p>{stats.complaints}</p>
        </Link>

        <Link to="/admin-maintenance" className="stat-card">
          <h5>Maintenance</h5>
          <p>{stats.maintenance}</p>
        </Link>

        <Link to="/admin-notices" className="stat-card">
          <h5>Notices</h5>
          <p>{stats.notices}</p>
        </Link>

        <Link to="/admin-facility-bookings" className="stat-card">
          <h5>Facility Bookings</h5>
          <p>{stats.facility}</p>
        </Link>
        <Link to="/admin-facilities" className="stat-card">
          <h5>Facilities</h5>
          <p>{stats.facility}</p>  
        </Link>
        <Link to="/admin-visitors" className="stat-card">
          <h5>Visitors</h5>
          <p>{stats.visitor}</p>
        </Link>
        {/* <Link to="/admin-parking" className="stat-card">
          <h5>Parking</h5>
          <p>{stats.parking}</p>
        </Link> */}

      </div>
    </div>
  </div>
);
}

export default AdminDashboard;

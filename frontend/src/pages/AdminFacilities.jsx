import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./AdminFacility.css";

function AdminFacilities() {
  const token = localStorage.getItem("token");
  const userRole = "admin";

  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");
  const [maxBookings, setMaxBookings] = useState(1);
  const [fee, setFee] = useState(0); // Fee per hour
  const [image, setImage] = useState(""); // Optional image URL

  const [editingId, setEditingId] = useState(null);

  // Fetch all facilities
  const fetchFacilities = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/facilities", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFacilities(res.data);
    } catch (err) {
      console.error(err);
      setFacilities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacilities();
  }, []);

  // Add or Edit facility
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !openingTime || !closingTime) {
      alert("Name, opening, and closing times are required");
      return;
    }

    const payload = {
      name,
      description,
      openingTime,
      closingTime,
      maxBookingsPerSlot: maxBookings,
      fee,
      image, // optional
    };

    try {
      if (editingId) {
        // Update facility
        await axios.put(
          `http://localhost:5000/api/facilities/${editingId}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage("Facility updated successfully!");
      } else {
        // Create facility
        await axios.post(
          "http://localhost:5000/api/facilities",
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage("Facility added successfully!");
      }

      
      await fetchFacilities();

      // Reset form
      setName("");
      setDescription("");
      setOpeningTime("");
      setClosingTime("");
      setMaxBookings(1);
      setFee(0);
      setImage("");
      setEditingId(null);

      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setMessage("Failed to save facility");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // Delete facility
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this facility?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/facilities/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFacilities((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      console.error(err);
      setMessage("Failed to delete facility");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // Edit facility
  const handleEdit = (facility) => {
    setEditingId(facility._id);
    setName(facility.name);
    setDescription(facility.description || "");
    setOpeningTime(facility.openingTime);
    setClosingTime(facility.closingTime);
    setMaxBookings(facility.maxBookingsPerSlot || 1);
    setFee(facility.fee || 0);
    
  };

  // // Toggle Active
  // const toggleActive = async (facility) => {
  //   try {
  //     const res = await axios.put(
  //       `http://localhost:5000/api/facilities/${facility._id}`,
  //       { isActive: !facility.isActive },
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );
  //     setFacilities((prev) =>
  //       prev.map((f) => (f._id === facility._id ? res.data : f))
  //     );
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

  return (
    <div>
      <Navbar userRole={userRole} />
      <div className="fac-container">
        <h2 className="mb-4" style={{ textAlign: "center" }}>Manage Facilities</h2>

        {message && <div className="alert alert-success">{message}</div>}

        {/* Facility Form */}
        <form onSubmit={handleSubmit} className="facility-form mb-5">
          <label>Facility Name:</label>
          <input
            type="text"
            placeholder="Facility Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

         

          <label>Opening Time:</label>
          <input
            type="time"
            value={openingTime}
            onChange={(e) => setOpeningTime(e.target.value)}
          />

          <label>Closing Time:</label>
          <input
            type="time"
            value={closingTime}
            onChange={(e) => setClosingTime(e.target.value)}
          />

          <label>Max Bookings per Slot:</label>
          <input
            type="number"
            min={1}
            value={maxBookings}
            onChange={(e) => setMaxBookings(Number(e.target.value))}
          />

          <label>Fee per hour (₹):</label>
          <input
            type="number"
            min={0}
            value={fee}
            onChange={(e) => setFee(Number(e.target.value))}
          />

          <button type="submit" className="facility-btn">
            {editingId ? "Update Facility" : "Add Facility"}
          </button>
        </form>

        {/* Facility Table */}
        {loading ? (
          <p>Loading facilities...</p>
        ) : facilities.length === 0 ? (
          <p>No facilities added yet.</p>
        ) : (
          <table className="fac-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                
                <th>Timing</th>
                <th>Max Bookings</th>
                <th>Fee (₹)</th>
                <th>Active</th>
                
              </tr>
            </thead>
            <tbody>
              {facilities.map((f) => (
                <tr key={f._id}>
                  <td>{f.name}</td>
                  <td>{f.description}</td>
                 
                  <td>{f.openingTime} - {f.closingTime}</td>
                  <td>{f.maxBookingsPerSlot}</td>
                  <td>₹{f.fee}</td>
                  {/* <td>
                    <button
                      className={`btn status-btn ${f.isActive ? "active-btn" : "inactive-btn"}`}
                      onClick={() => toggleActive(f)}
                    >
                      {f.isActive ? "Active" : "Inactive"}
                    </button>
                  </td> */}
                  <td>
                    <button className="fac-btn" onClick={() => handleEdit(f)}>Edit</button>
                    <button className="fac-btn" onClick={() => handleDelete(f._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminFacilities;
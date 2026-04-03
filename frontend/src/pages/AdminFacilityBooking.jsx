import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./AdminFacilityBooking.css";

const AdminFacilityBooking = () => {
  const token = localStorage.getItem("token");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Fetch all bookings (admin)
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/facility-bookings/admin",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setBookings(res.data); // array of bookings
      } catch (err) {
        console.error("Error fetching bookings:", err);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [token]);

  // Approve / Reject booking
  const handleStatusChange = async (id, status) => {
  try {
    console.log("Sending request to update booking", id, status);

    const res = await axios.put(
      `http://localhost:5000/api/facility-bookings/admin/${id}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log("Response from server:", res.data);

    setBookings((prev) =>
      prev.map((b) => (b._id === id ? { ...b, status } : b))
    );

    setMessage(`Booking ${status} successfully!`);
    setTimeout(() => setMessage(""), 3000);
  } catch (err) {
    console.error("Error in handleStatusChange:", err.response || err);

    const msg =
      err.response?.data?.message || "Failed to update status";
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  }
};

  return (
    <div>
      <Navbar userRole="admin" />
      <div className="facbook-container">
        <h2 className="page-title"> Facility Booking Requests</h2>

        {message && <div className="alert-box">{message}</div>}

        {loading ? (
          <div className="loader">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <p className="empty-text">No bookings available.</p>
        ) : (
          <div className="tablewrap">
            <table className="customtable">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Facility</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => {
                  const start = new Date(b.startDateTime);
                  const end = new Date(b.endDateTime);
                  const mins = Math.round((end - start) / (1000 * 60));

                  return (
                    <tr key={b._id}>
                      <td>{b.user?.name || "N/A"}</td>
                      <td>{b.facility?.name || "N/A"}</td>
                      <td>{start.toLocaleDateString()}</td>
                      <td>
                        {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} -{" "}
                        {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td>{mins} mins</td>
                      <td>
                        <span className={`status-pill ${b.status}`}>
                          {b.status || "pending"}
                        </span>
                      </td>
                      <td>
                        {b.status === "pending" ? (
                          <div className="action-buttons">
                            <button
                              className="approve-btn"
                              onClick={() => handleStatusChange(b._id, "approved")}
                            >
                              Approve
                            </button>
                            <button
                              className="reject-btn"
                              onClick={() => handleStatusChange(b._id, "rejected")}
                            >
                              Reject
                            </button>
                            <button
                              className="confirm-btn"
                              onClick={() => handleStatusChange(b._id, "confirmed")}
                            >
                             Confirmed
                            </button>
                          </div>
                        ) : (
                          <span className="done-text">✔ Done</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminFacilityBooking;
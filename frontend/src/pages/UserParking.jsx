import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const UserParking = () => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;
  const userId = user?.id;

  // Fetch slots & bookings
  useEffect(() => {
    if (!token) {
      setError("You must be logged in to view parking slots.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        const bookingsRes = await axios.get(`http://localhost:5000/api/parking/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMyBookings(bookingsRes.data);

        const slotsRes = await axios.get("http://localhost:5000/api/parking/available", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableSlots(slotsRes.data);

        setLoading(false);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, token]);

  // Razorpay Booking
  const bookSlot = async (slotId) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/parking/book",
        { userId, slotId, vehicleNumber: "ABC-1234" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { orderId, amount, currency, bookingId } = res.data;

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: "Apartment Parking",
        order_id: orderId,
        handler: async (response) => {
          await axios.post(
            "http://localhost:5000/api/parking/finalize",
            { bookingId, ...response },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          alert("Booking successful!");
          window.location.reload();
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Booking failed");
    }
  };

  if (loading) return <p>Loading parking data...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <Navbar userRole="resident" />
      <div style={{ maxWidth: "700px", margin: "auto", padding: "20px" }}>
        <h2>Available Parking Slots</h2>
        {availableSlots.length === 0 ? (
          <p>No available slots right now.</p>
        ) : (
          <ul>
            {availableSlots.map(slot => (
              <li key={slot._id}>
                {slot.slotNumber} | {slot.place} | ₹{slot.feeMonthly} 
                <button onClick={() => bookSlot(slot._id)}>Book</button>
              </li>
            ))}
          </ul>
        )}

        <h2>My Bookings</h2>
        {myBookings.length === 0 ? (
          <p>You have no bookings.</p>
        ) : (
          <ul>
            {myBookings.map(b => (
              <li key={b._id}>
                Slot: {b.slot?.slotNumber} | Status: {b.status} | Date: {new Date(b.startDate).toLocaleString()}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UserParking;
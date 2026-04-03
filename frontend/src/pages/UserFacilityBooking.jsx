import React, { useEffect, useState } from "react";
import Navbar from '../components/Navbar';
import axios from "axios";
import { MdMeetingRoom } from "react-icons/md";

const UserFacilityBooking = () => {
  const [facilities, setFacilities] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [myBookings, setMyBookings] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.id;

  const facilityImages = {
    Gym: "../images/gym.webp",
    SwimmingPool: "../images/swimmingpool.webp",
    Clubhouse: "../images/clubhouse.png",
    hall: "../images/hall.jpg",
  };

  // ------------------ FETCH FACILITIES ------------------
  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/facilities?all=true");
        setFacilities(res.data);
      } catch (err) {
        console.error("Error fetching facilities:", err);
      }
    };
    fetchFacilities();
  }, []);

  // ------------------ FETCH USER BOOKINGS ------------------
  const fetchMyBookings = async () => {
    if (!userId) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/facility-bookings/user/${userId}`);
      setMyBookings(res.data);
    } catch (err) {
      console.error("Error fetching my bookings:", err);
    }
  };

  useEffect(() => { fetchMyBookings(); }, [userId]);

  // ------------------ FETCH BOOKED SLOTS ------------------
  useEffect(() => {
    if (!selectedFacility || !date) return;

    const fetchBookedSlots = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/facility-bookings/${selectedFacility._id}/availability`,
          { params: { date } }
        );
        setBookedSlots(res.data.bookedSlots || []);
      } catch (err) {
        console.error("Error fetching booked slots:", err);
        setBookedSlots([]);
      }
    };

    fetchBookedSlots();
  }, [selectedFacility, date]);

  // ------------------ CHECK OVERLAPPING ------------------
  const isOverlapping = () => {
    if (!startTime || !endTime) return false;
    const start = new Date(`${date}T${startTime}`);
    const end = new Date(`${date}T${endTime}`);
    return bookedSlots.some(b => {
      const bStart = new Date(b.startDateTime);
      const bEnd = new Date(b.endDateTime);
      return start < bEnd && end > bStart;
    });
  };

  // ------------------ FACILITY BOOKING ------------------
  const handleBooking = async () => {
    if (!selectedFacility || !date || !startTime || !endTime) {
      setMessage("Please fill all fields");
      return;
    }
    if (!selectedFacility.isActive) {
      setMessage("This facility is currently inactive");
      return;
    }
    if (isOverlapping()) {
      setMessage("Selected time overlaps with existing booking");
      return;
    }
    if (!window.confirm(`Confirm booking for ${selectedFacility.name}?`)) return;

    setLoading(true);
    try {
      const startDateTime = `${date}T${startTime}`;
      const endDateTime = `${date}T${endTime}`;

      const res = await axios.post("http://localhost:5000/api/facility-bookings/user", {
        userId,
        facilityId: selectedFacility._id,
        startDateTime,
        endDateTime
      });

      const { orderId, amount, currency } = res.data;

      const options = {
        key: "rzp_test_SUjlqM4T2CDkac",
        amount,
        currency,
        name: "Kutumb Facility Booking",
        description: selectedFacility?.name,
        order_id: orderId,
        handler: async function (response) {
          try {
            await axios.post("http://localhost:5000/api/facility-bookings/user/finalize", {
              userId,
              facilityId: selectedFacility._id,
              startDateTime,
              endDateTime,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            });
            alert("Payment successful & booking confirmed!");
            fetchMyBookings();
          } catch (err) {
            alert("Payment succeeded but booking failed!");
            console.error(err);
          }
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: "#6d1b7b" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setMessage(err.response?.data?.message || "Booking failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ------------------ RENDER ------------------
  return (
    <div>
      <Navbar userRole={user?.role} />

      <style>{`
        .facility-card {
          margin-top:20px;
          width: 360px;
          padding: 15px;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 3px 10px rgba(0,0,0,0.2);
          transition: transform 0.2s;
        }
        .facility-card:hover { transform: scale(1.03); }
        .selected { border: 2px solid #6d1b7b; }
        .inactive { opacity: 0.6; }
        .btn { padding: 8px 12px; border-radius: 6px; border: none; cursor: pointer; }
        .btn-primary { background: #6d1b7b; color: #fff; }
        .btn-disabled { background: gray; cursor: not-allowed; }
        .booked-slot { color: red; font-size: 12px; margin-top: 5px; }
        .booking-box { position: relative; margin: 20px auto; max-width: 400px; padding: 20px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); display: flex; flex-direction: column; gap: 10px; }
        table { width: 100%; border-collapse: collapse; margin-top: 40px; }
        th, td { border: 1px solid #3d3c3c; padding: 10px; text-align: left; }
        th { background-color: #f5f5f5; }
      `}</style>

      <div style={{ maxWidth: "1500px", margin: "auto", padding: "20px" }}>
        {/* Facility Section */}
        <h2 style={{ textAlign: "center", color: "#4d055a", marginTop:"30px" }}>
          <MdMeetingRoom style={{color:"black"}} /> Book a Facility
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", justifyContent: "center" }}>
          {facilities.map(f => (
            <div key={f._id} className={`facility-card ${selectedFacility?._id === f._id ? "selected" : ""} ${!f.isActive ? "inactive" : ""}`}>
              <h3>{f.name}</h3>
              <img src={facilityImages[f.name] || "./images/gym.webp"} alt={f.name} style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "8px", marginBottom: "10px" }} />
              <p>⏰ Timing: {f.openingTime} - {f.closingTime}</p>
              <p>Fee ₹{f.fee}</p>
              {!f.isActive && <p style={{ color: "red" }}>Inactive</p>}
              <button className={`btn ${f.isActive ? "btn-primary" : "btn-disabled"}`} onClick={() => setSelectedFacility(f)} disabled={!f.isActive}>
                {f.isActive ? "Book Now" : "Unavailable"}
              </button>
            </div>
          ))}
        </div>

        {/* Facility Booking Box */}
        {selectedFacility && (
          <div className="booking-box">
            <h3>{selectedFacility.name}</h3>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />

            {bookedSlots.length > 0 && (
              <div className="booked-slot">
                <b>Already Booked:</b>
                {bookedSlots.map((b,i) => {
                  const s = new Date(b.startDateTime);
                  const e = new Date(b.endDateTime);
                  return <div key={i}>{s.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})} - {e.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</div>
                })}
              </div>
            )}

            {isOverlapping() && <p style={{ color:"red" }}>Time slot overlaps!</p>}

            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <button onClick={handleBooking} disabled={loading} className="btn btn-primary">{loading ? "Booking..." : "Confirm"}</button>
              <button onClick={() => setSelectedFacility(null)} className="btn btn-disabled">Cancel</button>
            </div>
          </div>
        )}

        {/* ------------------ MY BOOKINGS TABLE ------------------ */}
        <h2 style={{ textAlign:"center", color:"#4d055a", marginTop:"50px" }}>My Facility Bookings</h2>
        <table>
          <thead>
            <tr style={{border:"1px solid black"}} >
              <th style={{backgroundColor:"#f8d784"}}>Facility</th>
              <th style={{backgroundColor:"#f8d784"}}>Date</th>
              <th style={{backgroundColor:"#f8d784"}}>Start Time</th>
              <th style={{backgroundColor:"#f8d784"}}>End Time</th>
              <th style={{backgroundColor:"#f8d784"}}>Status</th>
            </tr>
          </thead>
          <tbody>
            {myBookings.length > 0 ? myBookings.map(b => (
              <tr key={b._id}>
                <td>{b.facility?.name}</td>
                <td>{new Date(b.startDateTime).toLocaleDateString()}</td>
                <td>{new Date(b.startDateTime).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</td>
                <td>{new Date(b.endDateTime).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</td>
                <td style={{color:"green"}}>{b.status || "Confirmed"}</td>
              </tr>
            )) : (
              <tr><td colSpan="5" style={{ textAlign:"center" }}>No bookings yet</td></tr>
            )}
          </tbody>
        </table>

        {message && <p style={{ textAlign:"center", marginTop:"10px", color:"red"}}>{message}</p>}
      </div>
    </div>
  );
};

export default UserFacilityBooking;
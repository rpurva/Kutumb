import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const AdminParking = () => {
  const [slotNumber, setSlotNumber] = useState("");
  const [place, setPlace] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [feeMonthly, setFeeMonthly] = useState("");
  const [feeQuarterly, setFeeQuarterly] = useState("");
  const [parkingSlots, setParkingSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  // Fetch all parking slots
  const fetchParkingSlots = async () => {
    if (!token) return alert("Not logged in!");
    try {
      const res = await axios.get("http://localhost:5000/api/parking", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setParkingSlots(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to fetch slots");
    }
  };

  useEffect(() => {
    fetchParkingSlots();
  }, []);

  // Add new slot
  const handleAddSlot = async () => {
    if (!slotNumber || !place || !vehicleType || !feeMonthly) {
      return alert("Please fill all required fields!");
    }

    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/parking",
        { slotNumber, place, vehicleType, feeMonthly, feeQuarterly },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Slot added successfully!");
      setSlotNumber(""); setPlace(""); setVehicleType(""); setFeeMonthly(""); setFeeQuarterly("");
      fetchParkingSlots();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to add slot");
    } finally {
      setLoading(false);
    }
  };

  // Toggle slot status
  const toggleSlotStatus = async (slotId, currentStatus) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/parking/${slotId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchParkingSlots();
    } catch (err) {
      console.error(err);
      alert("Failed to update slot status");
    }
  };

  return (
    <div>
      <Navbar userRole="admin" />
      <div style={{ maxWidth: "900px", margin: "auto", padding: "20px" }}>
        <h2 style={{ textAlign: "center", color: "#4d055a" }}>Admin Parking Management</h2>

        {/* Add Slot Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "30px" }}>
          <input type="text" placeholder="Slot Number" value={slotNumber} onChange={e => setSlotNumber(e.target.value)} />
          <input type="text" placeholder="Place / Zone" value={place} onChange={e => setPlace(e.target.value)} />
          <select value={vehicleType} onChange={e => setVehicleType(e.target.value)}>
            <option value="">Select Vehicle Type</option>
            <option value="2-wheeler">2-Wheeler</option>
            <option value="4-wheeler">4-Wheeler</option>
            <option value="both">Both</option>
          </select>
          <input type="number" placeholder="Monthly Fee" value={feeMonthly} onChange={e => setFeeMonthly(e.target.value)} />
          <input type="number" placeholder="Quarterly Fee" value={feeQuarterly} onChange={e => setFeeQuarterly(e.target.value)} />
          <button onClick={handleAddSlot} disabled={loading}>{loading ? "Adding..." : "Add Slot"}</button>
        </div>

        {/* Parking Slots Table */}
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Slot</th>
              <th>Place</th>
              <th>Vehicle Type</th>
              <th>Monthly Fee</th>
              <th>Quarterly Fee</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {parkingSlots.map(slot => (
              <tr key={slot._id}>
                <td>{slot.slotNumber}</td>
                <td>{slot.place}</td>
                <td>{slot.vehicleType}</td>
                <td>₹{slot.feeMonthly}</td>
                <td>₹{slot.feeQuarterly || 0}</td>
                <td style={{ color: slot.status === "available" ? "green" : "red" }}>{slot.status}</td>
                <td>
                  <button onClick={() => toggleSlotStatus(slot._id, slot.status)}>
                    {slot.status === "available" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminParking;
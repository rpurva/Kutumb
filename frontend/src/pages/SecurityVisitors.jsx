import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

function SecurityVisitors() {
  const token = localStorage.getItem("token");

  const [visitors, setVisitors] = useState([]);
  const [flatNumber, setFlatNumber] = useState("");
  const [resident, setResident] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const fetchVisitors = async () => {
    const res = await axios.get("/api/visitors", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setVisitors(res.data);
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  const searchResident = async () => {
    try {
      const res = await axios.get(`/api/users/by-flat/${flatNumber}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResident(res.data);
    } catch {
      setResident(null);
    }
  };

  const addVisitor = async () => {
    await axios.post(
      "/api/visitors",
      {
        name,
        phone,
        flatNumber,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setName("");
    setPhone("");
    setFlatNumber("");
    setResident(null);

    fetchVisitors();
  };

  const updateStatus = async (id, status) => {
    await axios.put(
      `/api/visitors/${id}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchVisitors();
  };

  return (
    <div>
      <Navbar userRole="security" />

      <h2>Security Panel</h2>

      <input
        placeholder="Flat Number"
        value={flatNumber}
        onChange={(e) => setFlatNumber(e.target.value)}
        onBlur={searchResident}
      />

      {resident && <p>{resident.name}</p>}

      <input placeholder="Visitor Name" onChange={(e) => setName(e.target.value)} />
      <input placeholder="Phone" onChange={(e) => setPhone(e.target.value)} />

      <button onClick={addVisitor}>Add</button>

      {visitors.map((v) => (
        <div key={v._id}>
          {v.name} - {v.resident?.flatNumber} - {v.status}

          {v.status === "Pending" && (
            <button onClick={() => updateStatus(v._id, "Checked-in")}>
              Check In
            </button>
          )}

          {v.status === "Checked-in" && (
            <button onClick={() => updateStatus(v._id, "Checked-out")}>
              Check Out
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default SecurityVisitors;
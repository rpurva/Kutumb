import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import ProtectedRoutes from "./ProtectedRoutes";

function SecurityDashboard() {
  const token = localStorage.getItem("token");

  const [visitors, setVisitors] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    purpose: "",
    wing:"",
    flat_no: "",
  });
  const [message, setMessage] = useState("");

  // ================= FETCH =================
  const fetchVisitors = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/visitors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVisitors(res.data);
    } catch (err) {
      console.error(err);
      setMessage("Failed to fetch visitors");
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  // ================= ADD =================
  const handleAddVisitor = async () => {
    if (!formData.name || !formData.flat_no) {
      setMessage("Name & Flat No required");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/visitors",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setVisitors([res.data, ...visitors]);
      setFormData({ name: "", phone: "", purpose: "", flat_no: "" ,wing:""});
      setMessage("Visitor added");
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Error adding visitor");
    }
  };

  // ================= STATUS =================
  const updateStatus = async (id, status) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/visitors/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setVisitors(visitors.map(v => v._id === id ? res.data : v));
    } catch (err) {
      console.error(err);
      setMessage("Status update failed");
    }
  };

  return (
    <ProtectedRoutes role="security">
      <Navbar userRole="security" />

      <style>{`
        .container { max-width: 1100px; margin: auto; padding: 20px; }
        h2 { text-align: center; color: #4d055a; }
        .carrd { background: #f5f5f5; padding: 15px; border-radius: 10px; margin-bottom: 20px; }
        input { width: 100%; margin-bottom: 10px; padding: 8px; border-radius: 6px; border: 1px solid #ccc; }
        button { padding: 8px 12px; border: none; border-radius: 6px; cursor: pointer; }
        .btn-primary { background: #6d1b7b; color: white; }
        .btn-success { background: green; color: white; }
        .btn-warning { background: orange; color: white; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 10px; border: 1px solid #ddd; }
        th { background: #6d1b7b; color: white; }
      `}</style>

      <div className="container">
        <h2>Security Dashboard</h2>

        {message && <p>{message}</p>}

        {/* FORM */}
        <div className="carrd">
          <input placeholder="Name" value={formData.name}
            onChange={(e)=>setFormData({...formData, name:e.target.value})}/>
          <input placeholder="Phone" value={formData.phone}
            onChange={(e)=>setFormData({...formData, phone:e.target.value})}/>
          <input placeholder="Purpose" value={formData.purpose}
            onChange={(e)=>setFormData({...formData, purpose:e.target.value})}/>
          <input placeholder="Wing" value={formData.wing}
            onChange={(e)=>setFormData({...formData, wing:e.target.value})}/>
            <input placeholder="Flat No" value={formData.flat_no}
            onChange={(e)=>setFormData({...formData, flat_no:e.target.value})}/>
          <button className="btn-primary" onClick={handleAddVisitor}>Add Visitor</button>
        </div>

        {/* TABLE */}
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Purpose</th>
              <th>Resident</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {visitors.map(v => (
              <tr key={v._id}>
                <td>{v.name}</td>
                <td>{v.phone || "-"}</td>
                <td>{v.purpose || "-"}</td>
                <td>
                  {v.resident
                    ? `${v.resident.wing}-${v.resident.flatNumber}`
                    : "-"}
                </td>
                <td>{v.status}</td>
                <td>
                  {v.status !== "Checked-in" && (
                    <button className="btn-success"
                      onClick={()=>updateStatus(v._id,"Checked-in")}>
                      Check-in
                    </button>
                  )}
                  {v.status === "Checked-in" && (
                    <button className="btn-warning"
                      onClick={()=>updateStatus(v._id,"Checked-out")}>
                      Check-out
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProtectedRoutes>
  );
}

export default SecurityDashboard;
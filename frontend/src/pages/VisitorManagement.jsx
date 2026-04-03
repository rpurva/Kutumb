import { useState, useEffect } from "react";
import axios from "axios";

function VisitorManagement({ user }) {
  const token = localStorage.getItem("token");
  const [visitors, setVisitors] = useState([]);
  const [newVisitor, setNewVisitor] = useState({ name: "", phone: "", flat_no: "", purpose: "" });
  const [message, setMessage] = useState("");
  

  // Inline CSS styles
  const styles = {
    container: { maxWidth: "1200px", margin: "auto", padding: "20px" },
    form: { display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" },
    input: { padding: "8px", flex: "1", borderRadius: "4px", border: "1px solid #ccc", minWidth: "150px" },
    button: { padding: "8px 16px", borderRadius: "4px", border: "none", background: "#007bff", color: "#fff", cursor: "pointer" },
    table: { width: "100%", borderCollapse: "collapse" },
    th: { border: "1px solid #ddd", padding: "8px", background: "#f2f2f2", textAlign: "center" },
    td: { border: "1px solid #ddd", padding: "8px", textAlign: "center" },
    alertSuccess: { padding: "10px", background: "#d4edda", color: "#155724", borderRadius: "4px", marginBottom: "10px" },
    alertError: { padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px", marginBottom: "10px" },
    actionBtn: { margin: "0 5px", padding: "4px 8px", border: "none", borderRadius: "4px", cursor: "pointer" }
  };

  // Fetch all visitors
  const fetchVisitors = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/visitors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVisitors(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setMessage("Failed to load visitors.");
    }
  };

  useEffect(() => {
    if (["admin", "security"].includes(user.role)) fetchVisitors();
  }, []);

  // Security: Add visitor
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newVisitor.name || !newVisitor.flat_no) {
      setMessage("Name and Flat No are required");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/visitors", newVisitor, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVisitors([res.data, ...visitors]);
      setNewVisitor({ name: "", phone: "", flat_no: "", purpose: "" });
      setMessage("Visitor added!");
    } catch (err) {
      console.error(err);
      setMessage("Failed to add visitor.");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  // Security: Update status
  const handleStatus = async (id, status) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/visitors/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVisitors(visitors.map(v => v._id === id ? res.data : v));
    } catch (err) {
      console.error(err);
      setMessage("Failed to update status.");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  if (!["admin", "security"].includes(user.role)) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>You do not have access to Visitor Management.</p>;
  }

  return (
    <div style={styles.container}>
      <h2>🏡 Visitor Management</h2>

      {message && <div style={message.includes("Failed") ? styles.alertError : styles.alertSuccess}>{message}</div>}

      {user.role === "security" && (
        <form style={styles.form} onSubmit={handleAdd}>
          <input placeholder="Name" value={newVisitor.name} onChange={e => setNewVisitor({...newVisitor, name: e.target.value})} style={styles.input} required />
          <input placeholder="Phone" value={newVisitor.phone} onChange={e => setNewVisitor({...newVisitor, phone: e.target.value})} style={styles.input} />
          <input placeholder="Flat No." value={newVisitor.flat_no} onChange={e => setNewVisitor({...newVisitor, flat_no: e.target.value})} style={styles.input} required />
          <input placeholder="Purpose" value={newVisitor.purpose} onChange={e => setNewVisitor({...newVisitor, purpose: e.target.value})} style={styles.input} />
          <button type="submit" style={styles.button}>Add Visitor</button>
        </form>
      )}

      {visitors.length === 0 ? (
        <p>No visitors found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Flat</th>
              <th style={styles.th}>Purpose</th>
              <th style={styles.th}>Status</th>
              {user.role === "security" && <th style={styles.th}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {visitors.map(v => (
              <tr key={v._id}>
                <td style={styles.td}>{v.name}</td>
                <td style={styles.td}>{v.resident?.flatNumber || v.flat_no}</td>
                <td style={styles.td}>{v.purpose}</td>
                <td style={styles.td}>{v.status}</td>
                {user.role === "security" && (
                  <td style={styles.td}>
                    {v.status === "Pending" && <button style={{...styles.actionBtn, background: "#28a745", color: "#fff"}} onClick={() => handleStatus(v._id, "Checked-in")}>Check-in</button>}
                    {v.status === "Checked-in" && <button style={{...styles.actionBtn, background: "#dc3545", color: "#fff"}} onClick={() => handleStatus(v._id, "Checked-out")}>Check-out</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default VisitorManagement;
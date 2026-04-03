import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

function AdminVisitors() {
  const token = localStorage.getItem("token");
  const [visitors, setVisitors] = useState([]);
  const [error, setError] = useState("");

  const fetchVisitors = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/visitors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVisitors(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load visitors");
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  return (
    <div>
      <Navbar userRole="admin" />

      <div className="contain" style={styles.contain}>
        <h2 style={styles.heading}><b>📋Visitor Records</b></h2>

        {error && <p>{error}</p>}

        {visitors.length === 0 ? (
          <p>No visitor records found.</p>
        ) : (
          <table className="records" style={styles.records}>
            <thead>
              <tr style={{padding:"25px",height:"40px",backgroundColor:"#f8d784",fontSize:"17px"}}>
                <td><b>Visitor Name</b></td>
                <td><b>Phone</b></td>
                <td><b>Purpose</b></td>
                <td><b>Resident</b></td>
                <td><b>Flat</b></td>
                <td><b>Date</b></td>
              </tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <tr key={v._id}>
                  <td>{v.name}</td>
                  <td>{v.phone}</td>
                  <td>{v.purpose || "-"}</td>
                  <td>{v.resident?.name || "N/A"}</td>
                  <td>
                    {v.resident?.wing} - {v.resident?.flatNumber}
                  </td>
                  <td>{new Date(v.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminVisitors;
const styles = {
  contain: {
    backgroundColor: "#f8f9fa",
    borderRadius: "8px",
    top:"0px",
    width:"203vh",
    margin:"20px",
  },
  heading: {
    color: "#333",
    textAlign: "center",
    padding:"10px",
  },
  records: {
    backgroundColor: "#fff",
  },
 th: {
  backgroundColor: "#f8d784",
  color: "white",
  textAlign: "center",

}
}

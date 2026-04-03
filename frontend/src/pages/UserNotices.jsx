import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

function UserNotices() {
  const token = localStorage.getItem("token");
  const [notices, setNotices] = useState([]);

  const fetchNotices = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notices", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotices(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  return (
    <>
      <Navbar userRole="resident" />
      <div className="container mt-4">
        <h2>Notice Board</h2>
        {notices.length === 0 ? (
          <p>No notices found.</p>
        ) : (
          notices.map((n) => (
            <div key={n._id} className="card mb-2 p-2">
              <h5>{n.title}</h5>
              <p>{n.description}</p>
              <small>Posted on: {new Date(n.createdAt).toLocaleString()}</small>
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default UserNotices;

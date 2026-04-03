import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./AdminUsers.css";

function AdminUsers() {
  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [editingUser, setEditingUser] = useState(null);

  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "resident",
    phone: "",
    flatNumber: "",
    wing: "",
    familyMembers: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      setMessage("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  
const handleAddSecurity = async () => {
  if (!formData.name || !formData.email || !formData.password) {
    setMessage("Please fill required fields");
    setTimeout(() => setMessage(""), 3000);
    return;
  }

  try {
    const res = await axios.post(
      "http://localhost:5000/api/users",
      { ...formData, role: "security" }, // force role
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setUsers((prev) => [...prev, res.data]);

    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      flatNumber: "",
      wing: "",
      familyMembers: "",
    });

    setMessage("Security added successfully!");
    setTimeout(() => setMessage(""), 3000);
  } catch (err) {
    console.error(err);
    setMessage("Failed to add security");
    setTimeout(() => setMessage(""), 3000);
  }
};
  // ✅ Delete user
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(users.filter((u) => u._id !== id));
      setMessage("User deleted");
    } catch (err) {
      console.error(err);
      setMessage("Delete failed");
    }
  };

 
  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      phone: user.phone || "",
      flatNumber: user.flatNumber || "",
      wing: user.wing || "",
      familyMembers: user.familyMembers || "",
    });
  };

  
  const handleEditSubmit = async () => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/users/${editingUser._id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUsers(users.map((u) => (u._id === editingUser._id ? res.data : u)));
      setEditingUser(null);
      setMessage("User updated");
    } catch (err) {
      console.error(err);
      setMessage("Update failed");
    }
  };

  
  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Navbar userRole="admin" />

      <div className="adminuserscontainer">
        <h2 className="pagetitle">👥 Resident Management</h2>

        {message && <div className="alertbox">{message}</div>}

       

       
        <input
          className="formcontrol"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

     
        {loading ? (
          <p>Loading...</p>
        ) : filteredUsers.length === 0 ? (
          <p>No users found</p>
        ) : (
          <div className="tablewrapper">
            <table className="customtablee">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Flat</th>
                  <th>Wing</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id} >
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.phone || "-"}</td>
                    <td>{user.flatNumber || "-"}</td>
                    <td>{user.wing || "-"}</td>
                    

                    <td>
                      <button
                        className="editbtn"
                        onClick={() => openEditModal(user)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteUser(user._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}


          <div className="carrd">
          <h5>Add Security</h5>

          <input
            className="form-control mb-2"
            placeholder="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <input
            className="form-control mb-2"
            placeholder="Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />

          <input
            type="password"
            className="form-control mb-2"
            placeholder="Password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />

          <button className="btnsecurity" onClick={handleAddSecurity}>
            Add Security
          </button>
        </div>

        
        {editingUser && (
          <div
            className="modal-overlay"
            onClick={() => setEditingUser(null)}
          >
            <div
              className="modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              <h5>Edit User</h5>

              <input
                className="form-control mb-2"
                placeholder="Phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />

              <input
                className="form-control mb-2"
                placeholder="Flat Number"
                value={formData.flatNumber}
                onChange={(e) =>
                  setFormData({ ...formData, flatNumber: e.target.value })
                }
              />

              <input
                className="form-control mb-2"
                placeholder="Wing"
                value={formData.wing}
                onChange={(e) =>
                  setFormData({ ...formData, wing: e.target.value })
                }
              />

              <div className="modal-actions">
                <button className="btn btn-success" onClick={handleEditSubmit}>
                  Save
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => setEditingUser(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminUsers;
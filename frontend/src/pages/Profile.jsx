import React, { useState, useEffect } from 'react';
import authServices from '../services/authServices';
import Navbar from '../components/Navbar';
import './Profile.css';

const Profile = () => {
  const [user, setUser] = useState({
    name: '',
    email: '',
    phone: '',
    flatNumber: '',
    wing: '',
    familyMembers: 1,
    role: 'user', // default role
  });

  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Fetch profile on mount
  useEffect(() => {
    authServices.getMyProfile()
      .then(data => {
        setUser({
          name: data.name,
          email: data.email,
          phone: data.phone || '',
          flatNumber: data.flatNumber || '',
          wing: data.wing || '',
          familyMembers: data.familyMembers || 1,
          role: data.role || 'user',
        });
      })
      .catch(() => setMessage({ text: 'Failed to load profile', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  // Handle input changes
  const handleChange = (e) => setUser({ ...user, [e.target.name]: e.target.value });

  // Simple phone validation
  const validatePhone = (phone) => {
    if (!phone) return true; // optional field
    return /^[0-9]{10}$/.test(phone);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validatePhone(user.phone)) {
      setMessage({ text: 'Phone number must be 10 digits', type: 'error' });
      return;
    }

    setUpdating(true);
    authServices.updateMyProfile(user)
      .then(() => {
        setMessage({ text: 'Profile updated successfully!', type: 'success' });
      })
      .catch(err => {
        const errorMsg = err.response?.data?.message || 'Failed to update profile';
        setMessage({ text: errorMsg, type: 'error' });
      })
      .finally(() => setUpdating(false));
  };

  if (loading) return <p className="text-center mt-5">Loading...</p>;

  return (
    <div>
      <Navbar userRole={user.role} />

      <div className="profile-container">
        <div className="profile-card">
          <h2>Your Profile</h2>

          {message.text && (
            <p
              className={message.type === 'success' ? 'msg-success' : 'msg-error'}
              role="alert"
            >
              {message.text}
            </p>
          )}

          <form onSubmit={handleSubmit} className="profile-form">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              value={user.name}
              onChange={handleChange}
              disabled={loading || updating}
              required
            />

            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              value={user.email}
              readOnly
              disabled
            />

            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              value={user.phone}
              onChange={handleChange}
              disabled={loading || updating}
              placeholder="10-digit phone number"
            />

            <label htmlFor="flatNumber">Flat Number</label>
            <input
              id="flatNumber"
              name="flatNumber"
              value={user.flatNumber}
              onChange={handleChange}
              disabled={loading || updating}
            />

            <label htmlFor="wing">Wing</label>
            <input
              id="wing"
              name="wing"
              value={user.wing}
              onChange={handleChange}
              disabled={loading || updating}
            />

            <label htmlFor="familyMembers">Family Members</label>
            <input
              id="familyMembers"
              name="familyMembers"
              type="number"
              min="1"
              value={user.familyMembers}
              onChange={handleChange}
              disabled={loading || updating}
            />

            <button type="submit" disabled={updating}>
              {updating ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;

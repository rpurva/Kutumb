import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const AUTH_URL = `${API_URL}/auth`;
const USER_URL = `${API_URL}/users`;

// Helper to get token headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
};

// ===== Auth =====

// Register user
export const registerUser = async (userData) => {
  try {
    const res = await axios.post(`${AUTH_URL}/register`, userData);
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: 'Registration failed' };
  }
};

// Login user
export const loginUser = async (loginData) => {
  try {
    const res = await axios.post(`${AUTH_URL}/login`, loginData);
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: 'Login failed' };
  }
};

// ===== Resident Profile =====

// Get logged-in user's profile
export const getMyProfile = async () => {
  try {
    const res = await axios.get(`${USER_URL}/me`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: 'Failed to fetch profile' };
  }
};

// Update logged-in user's profile
export const updateMyProfile = async (data) => {
  try {
    const res = await axios.put(`${USER_URL}/me`, data, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: 'Failed to update profile' };
  }
};

// ===== Admin: get/update user by ID =====
export const getUserProfile = async (userId) => {
  try {
    const res = await axios.get(`${USER_URL}/${userId}`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: 'Failed to fetch user profile' };
  }
};

export const updateUserProfile = async (userId, data) => {
  try {
    const res = await axios.put(`${USER_URL}/${userId}`, data, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: 'Failed to update user profile' };
  }
};

export default {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
  getUserProfile,
  updateUserProfile,
};

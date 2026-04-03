import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api", // change to your backend URL
});

// Add token automatically to all requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // token saved at login
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;

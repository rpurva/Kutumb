import { BrowserRouter, Routes, Route } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoutes from "./pages/ProtectedRoutes";

import UserDashboard from "./pages/UserDashboard";
import Profile from "./pages/Profile";
import MyComplaints from "./pages/MyComplaints";
import RaiseComplaint from "./pages/RaiseComplaints";
import UserNotices from "./pages/UserNotices";
import MyMaintenance from "./pages/UserMaintenance";
import UserFacilityBooking from "./pages/UserFacilityBooking";

import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminComplaints from "./pages/AdminComplaints";
import AdminNotices from "./pages/AdminNotices";
import AdminMaintenance from "./pages/AdminMaintenance";
import AdminFacilityBookings from "./pages/AdminFacilityBooking";
import AdminFacilities from "./pages/AdminFacilities";
import VisitorManagement from "./pages/VisitorManagement";
import SecurityDashboard from "./pages/SecurityDashboard";
import AdminVisitorManagement from "./pages/AdminVisitorManagement";
import AdminParking from "./pages/AdminParking";
import UserParking from "./pages/UserParking";



function App() {
  const currentUser = JSON.parse(localStorage.getItem("user")) || null;

  return (
    <BrowserRouter>
      <Routes>

        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Resident */}
        <Route
          path="/user-dashboard"
          element={
            <ProtectedRoutes role="resident">
              <UserDashboard />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoutes role="resident">
              <Profile />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/my-complaints"
          element={
            <ProtectedRoutes role="resident">
              <MyComplaints />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/complaints/new"
          element={
            <ProtectedRoutes role="resident">
              <RaiseComplaint />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/notices"
          element={
            <ProtectedRoutes role="resident">
              <UserNotices />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/my-maintenance"
          element={
            <ProtectedRoutes role="resident">
              <MyMaintenance />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/facility-booking"
          element={
            <ProtectedRoutes role="resident">
              <UserFacilityBooking />
            </ProtectedRoutes>
          }
        />
           <Route path="/user-parking" element={<ProtectedRoutes role="resident"><UserParking /></ProtectedRoutes>}/>

        {/* Admin */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoutes role="admin">
              <AdminDashboard />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/admin-users"
          element={
            <ProtectedRoutes role="admin">
              <AdminUsers />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/admin-complaints"
          element={
            <ProtectedRoutes role="admin">
              <AdminComplaints />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/admin-notices"
          element={
            <ProtectedRoutes role="admin">
              <AdminNotices />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/admin-maintenance"
          element={
            <ProtectedRoutes role="admin">
              <AdminMaintenance />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/admin-facility-bookings"
          element={
            <ProtectedRoutes role="admin">
              <AdminFacilityBookings />
            </ProtectedRoutes>
          }
        />

        <Route path="/admin-facilities" element={<AdminFacilities />} />

        <Route path="/admin-visitors" element= {<ProtectedRoutes role="admin"><AdminVisitorManagement/></ProtectedRoutes>}/>

        <Route path="/security-visitors" element={<ProtectedRoutes role="security"><VisitorManagement /></ProtectedRoutes>}/>
        
        <Route path="/security-dashboard" element={<ProtectedRoutes role="security"><SecurityDashboard /></ProtectedRoutes>}/>

        <Route path="/admin-parking" element={<ProtectedRoutes role="admin"><AdminParking /></ProtectedRoutes>}/>

     
                
      </Routes>
    </BrowserRouter>
  );
}

export default App;
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Home.css";
import { FaMoneyBillWave, FaTools, FaClipboardList } from "react-icons/fa";
import { MdMeetingRoom, MdNotifications } from "react-icons/md";
import { FaUserFriends } from "react-icons/fa";


function Home() {
  return (
    
  
    <div className="home-container">
  
      {/* ===== HERO SECTION ===== */}
      <header className="hero-section">
        <Navbar variant="home" />
        <div className="hero-content">
          
          <h1 className="logotext">KUTUMB</h1>
          <p className="tagline">SIMPLIFYING COMMUNITY LIVING</p>
          <p className="tagline2">Manage payments, complaints, visitors, and facilities — all in one place. </p>

          <div className="hero-buttons">
            <Link to="/login" className="btn primary-btn">Login</Link>
            <Link to="/register" className="btn secondary-btn">Register</Link>
          </div>
        </div>
      </header>

      {/* ===== FEATURES SECTION ===== */}
      <section id="features" className="features-section">
        <h2 className="section-title">Features</h2>
<div className="featurecards">
  
  <div className="card">
    <FaMoneyBillWave size={40} className="icon" />
    <h3>Online Payments</h3>
    <p>Pay maintenance bills securely with multiple payment options.</p>
  </div>

  <div className="card">
     <FaClipboardList className="icon" />
    <h3>Complaint System</h3>
    <p>Raise and track complaints with real-time updates.</p>
  </div>

  <div className="card">
     <MdNotifications className="icon" />
    <h3>Notice Board</h3>
    <p>Stay updated with important announcements from society.</p>
  </div>

  <div className="card">
     <MdMeetingRoom className="icon" />
    <h3>Facility Booking</h3>
    <p>Book amenities like clubhouse, gym, or hall easily.</p>
  </div>

  <div className="card">
     <FaTools className="icon" />
    <h3>Maintenance Tracking</h3>
    <p>Track dues, expenses, and maintenance schedules.</p>
  </div>

  <div className="card">
    <FaUserFriends size={40} className="icon" />
    <h3>Visitor Management</h3>
    <p>Secure entry system for guests with digital logs.</p>
  </div>

</div>      
      </section>

      <section id="about" className="about-section">
  <h2 className="section-title">About Us</h2>

  <div className="about-container">
    <div className="about-text">
      <p>
        <span style={{color:"orangered",fontWeight:"bolder"}}>KUTUMB</span> is a modern housing society management system designed to simplify
        everyday community operations. From handling maintenance payments and
        complaints to managing visitors and facilities, we bring everything
        together in one seamless platform.
      </p>

      <p>
        Our goal is to make residential living more organized, secure, and
        convenient for both residents and administrators.
      </p>
    </div>
  </div>
</section>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        © 2026 KUTUMB. All rights reserved.
      </footer>

    </div>
 
  );
}

export default Home;
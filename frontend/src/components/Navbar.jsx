import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { useState } from "react";
import LogoutButton from "./LogoutButton";
import { FaBars, FaUserCircle } from "react-icons/fa";
import Home from "../pages/Home";

const Navbar = ({ variant = "default" }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const userRole = user?.role;

const showMenuIcon = variant !== "home" && ["admin", "resident", "security"].includes(userRole);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className={`navbar ${variant === "home" ? "home-navbar" : ""}`}>
        
       
        <div className="navbar-left">
          {showMenuIcon && (
            <FaBars
              className="menu-icon"
              onClick={() => setMenuOpen(!menuOpen)}
            />
          )}

          <Link to="/" className="brand">
            KUt&#775;UMB.
          </Link>
        </div>

        
        <div className="navbar-right">
          {variant === "home" ? (
            <>
            {
              user &&
              <>
               <div className="nav-links">
            <HashLink smooth to="/#features">Features</HashLink>
            <HashLink smooth to="/#about">About</HashLink>
              </div>
              </>
            }
              {user && 
              <>
                     
            <Link to="/login" className="login-btn">Login</Link>
           
           
            </>
              }
            </>
          ) : (
            <>
              {userRole === "resident" && (
                <>
                  <Link to="/profile" className="profile-icon">
                    <FaUserCircle />
                  </Link>
                  <LogoutButton />
                </>
              )}

              {userRole === "admin" && <LogoutButton />}

              {userRole === "security" && <LogoutButton />}
            </>
          )}
        </div>
      </nav>

      {/* DROPDOWN MENU */}
      {variant !== "home" && menuOpen && (
        <div className="dropdown-menu">
          
          {userRole === "admin" && (
            <>
          
              <Link to="/admin-dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/admin-users" onClick={() => setMenuOpen(false)}>Residents</Link>
              <Link to="/admin-complaints" onClick={() => setMenuOpen(false)}>Complaints</Link>
              <Link to="/admin-maintenance" onClick={() => setMenuOpen(false)}>Maintenance</Link>
              <Link to="/admin-notices" onClick={() => setMenuOpen(false)}>Notices</Link>
              <Link to="/admin-facility-bookings" onClick={() => setMenuOpen(false)}>Facility Bookings</Link>
              <Link to="/admin-facilities" onClick={() => setMenuOpen(false)}>Facilities</Link>
              <Link to="/admin-visitors" onClick={() => setMenuOpen(false)}>Visitors</Link>
            </>
          )}

          {userRole === "resident" && (
            <>
              <Link to="/user-dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/my-complaints" onClick={() => setMenuOpen(false)}>My Complaints</Link>
              <Link to="/complaints/new" onClick={() => setMenuOpen(false)}>Raise Complaint</Link>
              <Link to="/my-maintenance" onClick={() => setMenuOpen(false)}>Maintenance</Link>
              <Link to="/facility-booking" onClick={() => setMenuOpen(false)}>Facility Booking</Link>
            </>
          )}

          {userRole === "security" && (
            <Link to="/security-dashboard" onClick={() => setMenuOpen(false)}>
              Security Dashboard
            </Link>
          )}

          {!user && (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}

      {/* STYLES */}
      <style>
        {`
        .navbar 
        {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0px 10px;         
          color: #fff;
          background-color:rgb(239, 237, 234);
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
          position: relative;
          top: 0;
          z-index: 100;
          height:70px;
          margin-top:3px;
          border-radius:12px;
           top:21px;
          margin:8px;
           width:99%;
          
        }

        .home-navbar 
        {
          background: transparent;
          background-color:rgba(217, 219, 207, 0.85);
          box-shadow: 0px 8px 20px rgb(0,0,0,0.2);
          border-radius:12px;
          position: absolute;
          top:25px;
          left:25px;
          width: 97%;
          margin: 0;
        }  

        .navbar-left 
        {
          display:flex;
          padding-bottom:20px;
          padding-left:20px;
          margin-top:15px;
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .navbar-right 
        {
          padding-top:10px;
          padding-right:20px;     
          display: flex;
          align-items: center;
          gap: 20px;   
          margin-bottom:15px;  
        }

        .nav-links 
        {
          display: flex;
          gap: 30px;
          margin-right:50px;
        }
        .nav-links a
        {
          text-decoration:none;
          color:black;
          font-size:17px;
        }
          
          
        .login-btn 
        {
          padding:12px;
          border-radius: 12px;
          background-color: teal;
          color: white;
          text-decoration: none;
          font-weight:bolder;
          width:100px;
          height:50px;
        }

        .brand 
        {
          position:static;
          font-size: 25px;
          font-weight: 900;
          text-decoration: none;
          color: #bc3103;
          letter-spacing: 1px;
          font-family: 'Samkarn', sans-serif;      
        }

        
         .menu-icon {
          font-size: 22px;
          cursor: pointer;
          color:black;
        }

        // .navbar-right {
        // width:100%;
        // position:absolute;
        // margin-left:85px;
        // display: flex;
        // align-items: center;
        // justify-content: space-between;
        // padding-bottom:20px;
     
        // }
        // .nav-links {
        //  display: flex;
        //   gap: 25px;
         
        //    }
        // .nav-links HashLinks{
        // color:blue;
        // }

        // .navbar-right a {
        //   color: black;
        //   text-decoration: none;
        //   font-weight: 500;
        // }

        .profile-icon {
          font-size: 26px;
          color:black;
          display: flex;
          align-items: center;
        }
       

        /* Dropdown */
        .dropdown-menu {
          position: absolute;
          top: 60px;
          left: 20px;
          background: white;
          color: black;
          border-radius: 12px;
          padding: 12px;
          width: 220px;
          box-shadow: 0 6px 18px rgba(0,0,0,0.15);
          display: flex;
          flex-direction: column;
          gap: 8px;
          z-index: 200;
          animation: fadeIn 0.2s ease-in-out;
        }

        .dropdown-menu a {
          text-decoration: none;
          color: #333;
          padding: 10px;
          border-radius: 8px;
          font-size: 14px;
          transition: 0.2s;
        }

        .dropdown-menu a:hover {
          background-color: #f1f1f1;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
            @media (max-width: 400px) {
            .navbar{
            width:340px;
            font:10px;
            margin-left:20px;
            }
            }
        }
      `}</style>
    </>
  );
};

export default Navbar;
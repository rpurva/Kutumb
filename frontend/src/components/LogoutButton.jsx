import { useNavigate } from "react-router-dom";

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role"); 
    navigate("/"); 
  };

 return (
  <>
    <button className="logout" onClick={handleLogout}>Logout</button>
    
    <style>
      {`
      .logout {
        background-color: #92210f;
        color: white;
        padding: 10px;
        border: none;
        border-radius: 12px;
         width:100px;
          height:50px;
      }
      `}
    </style>
  </>
);
}

export default LogoutButton;


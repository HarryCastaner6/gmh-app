import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Team = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect to the new Leadership Team page
    navigate("/co-founders", { replace: true });
  }, [navigate]);

  return null;
};

export default Team;
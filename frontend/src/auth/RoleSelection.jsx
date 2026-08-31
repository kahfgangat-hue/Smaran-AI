import { useNavigate } from "react-router-dom";
import "./RoleSelection.css";

function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="role-page">
      <div className="role-container">

        <div className="role-logo">
          🧠
        </div>

        <h1>Smaran AI</h1>

        <p className="role-subtitle">
          Your companion for everyday memory and cognitive support.
        </p>

        <div className="role-card">

          <h2>Welcome</h2>

          <p className="role-question">
            Who are you?
          </p>

          <div className="role-buttons">

            <button
              type="button"
              className="role-button elder-button"
              onClick={() => navigate("/elder/login")}
            >
              <span className="role-icon">👴</span>

              <span>
                <strong>Elder</strong>
                <small>Continue as an elder</small>
              </span>

              <span className="role-arrow">→</span>
            </button>

            <button
              type="button"
              className="role-button caregiver-button"
              onClick={() => navigate("/caregiver/login")}
            >
              <span className="role-icon">👨‍⚕️</span>

              <span>
                <strong>Caregiver</strong>
                <small>Continue as a caregiver</small>
              </span>

              <span className="role-arrow">→</span>
            </button>

          </div>

        </div>

        <p className="role-footer">
          Simple. Comfortable. Made for everyday support.
        </p>

      </div>
    </div>
  );
}

export default RoleSelection;
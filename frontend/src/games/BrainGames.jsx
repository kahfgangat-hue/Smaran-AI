import { useNavigate } from "react-router-dom";
import "./BrainGames.css";

function BrainGames() {
  const navigate = useNavigate();

  return (
    <div className="brain-games-page">
      <div className="brain-games-container">

        <button
          className="brain-back-button"
          onClick={() => navigate("/elder/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <h1>🧠 Brain Games</h1>

        <p className="brain-subtitle">
          Challenge your mind with fun and engaging games.
        </p>

        <div className="brain-games-grid">

          {/* GAME 3 — PATTERN MATCH */}
          <div className="brain-game-card">

            <div className="brain-game-icon">
              🧩
            </div>

            <h2>Pattern Match</h2>

            <p>
              Look carefully at the pattern and
              choose the matching sequence.
            </p>

            <button
              className="brain-play-button"
              onClick={() =>
                navigate(
                  "/elder/brain-games/pattern-match"
                )
              }
            >
              Play Game
            </button>

          </div>

          {/* GAME 4 — ODD ONE OUT */}
          <div className="brain-game-card">

            <div className="brain-game-icon">
              🔍
            </div>

            <h2>Odd One Out</h2>

            <p>
              Find the object that is different
              from the others.
            </p>

            <button
              className="brain-play-button"
              onClick={() =>
                navigate(
                  "/elder/brain-games/odd-one-out"
                )
              }
            >
              Play Game
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}

export default BrainGames;
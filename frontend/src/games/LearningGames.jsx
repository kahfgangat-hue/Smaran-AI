import { useNavigate } from "react-router-dom";

import "./LearningGames.css";

function LearningGames() {
  const navigate = useNavigate();

  return (
    <div className="learning-games">

      <div className="learning-container">

        {/* BACK TO DASHBOARD */}

        <button
          type="button"
          className="learning-back"
          onClick={() =>
            navigate("/elder/dashboard")
          }
        >
          ← Back to Dashboard
        </button>


        {/* HEADER */}

        <h1>
          📚 Learning Games
        </h1>

        <p className="learning-subtitle">
          Learn, practice and keep your mind active!
        </p>


        {/* GAMES */}

        <div className="learning-grid">

          {/* NUMBER GAME */}

          <button
            type="button"
            className="learning-card"
            onClick={() =>
              navigate(
                "/elder/learning-games/number-game"
              )
            }
          >

            <span className="learning-icon">
              🔢
            </span>

            <strong>
              Number Game
            </strong>

            <span>
              Practice numbers and improve your
              concentration.
            </span>

          </button>


          {/* WORD GAME */}

          <button
            type="button"
            className="learning-card"
            onClick={() =>
              navigate(
                "/elder/learning-games/word-game"
              )
            }
          >

            <span className="learning-icon">
              🔤
            </span>

            <strong>
              Word Game
            </strong>

            <span>
              Remember words and exercise your
              language skills.
            </span>

          </button>

        </div>

      </div>

    </div>
  );
}

export default LearningGames;
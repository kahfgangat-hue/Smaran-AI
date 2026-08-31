import { useNavigate } from "react-router-dom";

import "./ReasoningGames.css";

function ReasoningGames() {
  const navigate = useNavigate();

  return (
    <div className="reasoning-games">

      <div className="reasoning-container">

        {/* BACK BUTTON */}
        <button
          type="button"
          className="reasoning-back"
          onClick={() => navigate("/elder/dashboard")}
        >
          ← Back to Dashboard
        </button>


        {/* HEADER */}
        <header className="reasoning-header">

          <div className="reasoning-icon">
            ♟️
          </div>

          <div className="reasoning-header-text">

            <h1>
              Reasoning Games
            </h1>

            <p>
              Take your time and enjoy activities
              that exercise your thinking and problem-solving skills.
            </p>

          </div>

        </header>


        {/* HELPFUL MESSAGE */}
        <div className="reasoning-intro">

          <span className="reasoning-intro-icon">
            💡
          </span>

          <div>
            <strong>
              Take your time
            </strong>

            <p>
              There is no need to hurry. Choose an activity
              and solve it at your own pace.
            </p>
          </div>

        </div>


        {/* GAMES SECTION */}
        <section className="reasoning-section">

          <h2>
            Choose an Activity
          </h2>

          <div className="reasoning-grid">

            {/* CHESS PUZZLE */}
            <button
              type="button"
              className="reasoning-card"
              onClick={() =>
                navigate(
                  "/elder/reasoning-games/chess-puzzle"
                )
              }
            >

              <div className="reasoning-card-top">

                <div className="reasoning-card-icon">
                  ♟️
                </div>

                <span className="reasoning-card-level">
                  Beginner Friendly
                </span>

              </div>

              <div className="reasoning-card-content">

                <h3>
                  Chess Puzzle
                </h3>

                <p>
                  Find the best move on the chessboard.
                  Look carefully and choose the move
                  you think is correct.
                </p>

              </div>

              <div className="reasoning-play">
                Play Puzzle
                <span>→</span>
              </div>

            </button>

          </div>

        </section>


        {/* SUPPORT MESSAGE */}
        <section className="reasoning-support">

          <div className="reasoning-support-icon">
            🌟
          </div>

          <div>

            <h3>
              You're doing great!
            </h3>

            <p>
              Every activity is an opportunity to practice.
              Just do your best and enjoy the game.
            </p>

          </div>

        </section>

      </div>

    </div>
  );
}

export default ReasoningGames;
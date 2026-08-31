import { useNavigate } from "react-router-dom";

import "./MemoryGame.css";

function MemoryGame() {
  const navigate = useNavigate();

  return (
    <div className="memory-game">

      <div className="memory-container">

        {/* HEADER */}

        <div className="memory-header">

          <div className="memory-icon">
            🧠
          </div>

          <h1>
            Memory Games
          </h1>

          <p>
            Choose a game to exercise your memory.
          </p>

        </div>


        {/* GAME OPTIONS */}

        <div className="memory-game-menu">

          {/* OBJECT RECALL */}

          <button
            type="button"
            className="memory-game-card"
            onClick={() =>
              navigate("/elder/games/object-recall")
            }
          >

            <div className="memory-card-icon">
              🍎
            </div>

            <div className="memory-card-content">

              <h2>
                Object Recall
              </h2>

              <p>
                Look at objects and remember them.
              </p>

              <span className="memory-play-button">
                Start Game →
              </span>

            </div>

          </button>


          {/* SEQUENCE MEMORY */}

          <button
            type="button"
            className="memory-game-card"
            onClick={() =>
              navigate("/elder/games/sequence-recall")
            }
          >

            <div className="memory-card-icon">
              🔢
            </div>

            <div className="memory-card-content">

              <h2>
                Sequence Memory
              </h2>

              <p>
                Remember numbers and their order.
              </p>

              <span className="memory-play-button">
                Start Game →
              </span>

            </div>

          </button>

        </div>


        {/* BACK BUTTON */}

        <button
          type="button"
          className="memory-back-button"
          onClick={() =>
            navigate("/elder/dashboard")
          }
        >
          ← Back to Dashboard
        </button>

      </div>

    </div>
  );
}

export default MemoryGame;
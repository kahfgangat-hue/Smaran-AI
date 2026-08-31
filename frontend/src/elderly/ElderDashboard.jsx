import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import { getAuth } from "firebase/auth";

import {
  getUserProfile,
} from "../../services/userService";

import {
  logoutUser,
} from "../../services/authService";

import {
  sendMessageToSmaran,
} from "../../services/smaranAi";

import app from "../../services/firebase";

import "./ElderDashboard.css";

function ElderDashboard() {
  const navigate = useNavigate();
  const auth = getAuth(app);

  const [name, setName] =
    useState("Friend");

  const [mood, setMood] =
    useState("");

  const [showSmaran, setShowSmaran] =
    useState(false);

  const [smaranMessages,
    setSmaranMessages] =
    useState([
      {
        role: "model",
        text:
          "Hello! I'm Smaran. It's lovely to talk with you. How are you feeling today?",
      },
    ]);

  const [smaranInput,
    setSmaranInput] =
    useState("");

  const [smaranLoading,
    setSmaranLoading] =
    useState(false);

  const [smaranError,
    setSmaranError] =
    useState("");

  useEffect(() => {
    const loadUser =
      async () => {
        const user =
          auth.currentUser;

        if (!user) {
          navigate(
            "/elder/login"
          );
          return;
        }

        try {
          const profile =
            await getUserProfile(
              user.uid
            );

          if (
            profile &&
            profile.name
          ) {
            setName(
              profile.name
            );
          }
        } catch (error) {
          console.error(
            "Could not load profile:",
            error
          );
        }
      };

    loadUser();
  }, [auth, navigate]);

  const handleSmaranSend =
    async () => {
      const text =
        smaranInput.trim();

      if (
        !text ||
        smaranLoading
      ) {
        return;
      }

      const userMessage = {
        role: "user",
        text,
      };

      const updatedMessages = [
        ...smaranMessages,
        userMessage,
      ];

      setSmaranMessages(
        updatedMessages
      );

      setSmaranInput("");
      setSmaranError("");
      setSmaranLoading(true);

      try {
        const reply =
          await sendMessageToSmaran(
            updatedMessages,
            "English"
          );

        setSmaranMessages(
          (previousMessages) => [
            ...previousMessages,
            {
              role: "model",
              text: reply,
            },
          ]
        );
      } catch (error) {
        console.error(
          "Smaran error:",
          error
        );

        setSmaranError(
          error instanceof Error
            ? error.message
            : "Unable to connect to Smaran AI."
        );
      } finally {
        setSmaranLoading(
          false
        );
      }
    };

  const handleSmaranKeyDown =
    (event) => {
      if (
        event.key === "Enter" &&
        !event.shiftKey
      ) {
        event.preventDefault();
        handleSmaranSend();
      }
    };

  const handleLogout =
    async () => {
      await logoutUser();
      navigate("/");
    };

  return (
    <div className="elder-dashboard">

      <header className="dashboard-header">

        <div>
          <h1>
            Smaran AI
          </h1>

          <p>
            Your memory & cognitive companion
          </p>
        </div>

        <button
          type="button"
          className="profile-button"
          onClick={() =>
            navigate(
              "/elder/profile"
            )
          }
        >
          👤 My Profile
        </button>

      </header>

      <main className="dashboard-content">

        <section className="welcome-section">

          <h2>
            Hello, {name}! 👋
          </h2>

          <p>
            We're happy to see you today.
          </p>

        </section>

        <section className="mood-section">

          <h3>
            How are you feeling today?
          </h3>

          <div className="mood-buttons">

            {[
              ["happy", "😊", "Happy"],
              ["okay", "😐", "Okay"],
              ["sad", "😔", "Sad"],
              ["tired", "😴", "Tired"],
            ].map(
              ([value, icon, label]) => (
                <button
                  key={value}
                  type="button"
                  className={
                    mood === value
                      ? "mood active"
                      : "mood"
                  }
                  onClick={() =>
                    setMood(value)
                  }
                >
                  {icon}
                  <span>
                    {label}
                  </span>
                </button>
              )
            )}

          </div>

          {mood && (
            <p className="mood-message">
              Thank you for sharing how you're feeling. ❤️
            </p>
          )}

        </section>

        <section className="features-section">

          <h3>
            What would you like to do?
          </h3>

          <div className="feature-grid">

            <button
              type="button"
              className="feature-card"
              onClick={() =>
                navigate(
                  "/elder/memory-game"
                )
              }
            >
              <span className="feature-icon">
                🧠
              </span>

              <strong>
                Memory Games
              </strong>

              <span>
                Exercise your memory
              </span>
            </button>

            <button
              type="button"
              className="feature-card"
              onClick={() =>
                navigate(
                  "/elder/brain-games"
                )
              }
            >
              <span className="feature-icon">
                🎮
              </span>

              <strong>
                Brain Games
              </strong>

              <span>
                Fun cognitive activities
              </span>
            </button>

            <button
              type="button"
              className="feature-card"
              onClick={() =>
                navigate(
                  "/elder/learning-games"
                )
              }
            >
              <span className="feature-icon">
                📚
              </span>

              <strong>
                Learning Games
              </strong>

              <span>
                Numbers and word activities
              </span>
            </button>

            <button
              type="button"
              className="feature-card"
              onClick={() =>
                navigate(
                  "/elder/reasoning-games"
                )
              }
            >
              <span className="feature-icon">
                ♟️
              </span>

              <strong>
                Reasoning Games
              </strong>

              <span>
                Challenge your thinking and problem-solving
              </span>
            </button>

            <button
              type="button"
              className="feature-card"
              onClick={() =>
                setShowSmaran(true)
              }
            >
              <span className="feature-icon">
                💬
              </span>

              <strong>
                Talk to Smaran AI
              </strong>

              <span>
                Have a friendly conversation
              </span>
            </button>

            <button
              type="button"
              className="feature-card"
              onClick={() =>
                navigate(
                  "/elder/progress"
                )
              }
            >
              <span className="feature-icon">
                📊
              </span>

              <strong>
                My Progress
              </strong>

              <span>
                See your activities
              </span>
            </button>

          </div>

        </section>

        <section className="daily-section">

          <h3>
            Today's Reminder
          </h3>

          <div className="reminder-card">

            <span>
              🌟
            </span>

            <div>

              <strong>
                Keep your mind active!
              </strong>

              <p>
                Try a memory game today and keep practicing.
              </p>

            </div>

          </div>

        </section>

        {showSmaran && (
          <div className="smaran-overlay">

            <div className="smaran-chat">

              <div className="smaran-chat-header">

                <div>

                  <h2>
                    Smaran AI
                  </h2>

                  <p>
                    Your friendly companion
                  </p>

                </div>

                <button
                  type="button"
                  className="smaran-close"
                  onClick={() =>
                    setShowSmaran(false)
                  }
                >
                  ×
                </button>

              </div>

              <div className="smaran-messages">

                {smaranMessages.map(
                  (message, index) => (
                    <div
                      key={`${message.role}-${index}`}
                      className={
                        message.role === "user"
                          ? "smaran-message user"
                          : "smaran-message"
                      }
                    >
                      {message.text}
                    </div>
                  )
                )}

                {smaranLoading && (
                  <div className="smaran-message">
                    Smaran is thinking...
                  </div>
                )}

              </div>

              {smaranError && (
                <div className="smaran-error">
                  {smaranError}
                </div>
              )}

              <div className="smaran-input-area">

                <input
                  type="text"
                  value={smaranInput}
                  onChange={(event) =>
                    setSmaranInput(
                      event.target.value
                    )
                  }
                  onKeyDown={
                    handleSmaranKeyDown
                  }
                  placeholder="Talk to Smaran..."
                  disabled={smaranLoading}
                />

                <button
                  type="button"
                  onClick={
                    handleSmaranSend
                  }
                  disabled={
                    smaranLoading ||
                    !smaranInput.trim()
                  }
                >
                  {smaranLoading
                    ? "..."
                    : "Send"}
                </button>

              </div>

            </div>

          </div>
        )}

        <button
          type="button"
          className="logout-button"
          onClick={
            handleLogout
          }
        >
          Logout
        </button>

      </main>

    </div>
  );
}

export default ElderDashboard;
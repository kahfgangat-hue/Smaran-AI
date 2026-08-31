import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import { getAuth } from "firebase/auth";

import app from "../../services/firebase";

import {
  getUserProfile,
  getAllElders,
} from "../../services/userService";

import {
  getElderProgress,
} from "../../services/progressService";

import {
  logoutUser,
} from "../../services/authService";

import "./CaregiverDashboard.css";

function CaregiverDashboard() {
  const navigate = useNavigate();
  const auth = getAuth(app);

  const [caregiverName, setCaregiverName] =
    useState("Caregiver");

  const [elders, setElders] =
    useState([]);

  const [selectedElder, setSelectedElder] =
    useState(null);

  const [elderProgress, setElderProgress] =
    useState([]);

  const [activeSection, setActiveSection] =
    useState("elders");

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      const user = auth.currentUser;

      if (!user) {
        navigate("/caregiver/login");
        return;
      }

      try {
        const profile =
          await getUserProfile(user.uid);

        if (
          profile?.role &&
          profile.role !== "caregiver"
        ) {
          navigate("/");
          return;
        }

        setCaregiverName(
          profile?.name || "Caregiver"
        );

        const elderList =
          await getAllElders();

        setElders(elderList);
      } catch (error) {
        console.error(
          "Caregiver dashboard error:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [auth, navigate]);

  const handleSelectElder = async (elder) => {
    setSelectedElder(elder);
    setActiveSection("progress");
    setElderProgress([]);

    try {
      const progress =
        await getElderProgress(elder.id);

      setElderProgress(progress);
    } catch (error) {
      console.error(
        "Could not load elder progress:",
        error
      );

      setElderProgress([]);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="caregiver-page">
        <div className="caregiver-loading">
          <div className="caregiver-loading-icon">
            🧠
          </div>

          <h2>
            Loading your dashboard...
          </h2>

          <p>
            Please wait a moment.
          </p>
        </div>
      </div>
    );
  }

  const totalActivities =
    elderProgress.length;

  const averageAccuracy =
    totalActivities > 0
      ? Math.round(
          elderProgress.reduce(
            (sum, result) =>
              sum +
              Number(result.accuracy || 0),
            0
          ) / totalActivities
        )
      : 0;

  const alerts =
    elders.filter(
      (elder) =>
        elder.alert === true
    );

  return (
    <div className="caregiver-page">

      {/* HEADER */}

      <header className="caregiver-header">

        <div className="caregiver-brand">

          <div className="caregiver-brand-icon">
            🧠
          </div>

          <div>
            <h1>
              Smaran AI
            </h1>

            <p>
              Caregiver Dashboard
            </p>
          </div>

        </div>

        <div className="caregiver-user">

          <div className="caregiver-user-info">
            <span className="caregiver-user-icon">
              👩‍⚕️
            </span>

            <span>
              {caregiverName}
            </span>
          </div>

          <button
            type="button"
            className="caregiver-logout"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </header>

      {/* MAIN */}

      <main className="caregiver-container">

        {/* WELCOME */}

        <section className="caregiver-welcome">

          <div>

            <span className="caregiver-welcome-label">
              Care & Support
            </span>

            <h2>
              Welcome, {caregiverName}
            </h2>

            <p>
              Manage and support your elders
              with their everyday cognitive
              activities.
            </p>

          </div>

          <div className="caregiver-welcome-icon">
            💙
          </div>

        </section>

        {/* NAVIGATION */}

        <nav
          className="caregiver-tabs"
          aria-label="Caregiver dashboard sections"
        >

          <button
            type="button"
            className={
              activeSection === "elders"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveSection("elders")
            }
          >
            <span>👥</span>
            <span>My Elders</span>
          </button>

          <button
            type="button"
            className={
              activeSection === "progress"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveSection("progress")
            }
          >
            <span>📊</span>
            <span>Progress</span>
          </button>

          <button
            type="button"
            className={
              activeSection === "alerts"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveSection("alerts")
            }
          >
            <span>🔔</span>
            <span>Alerts</span>

            {alerts.length > 0 && (
              <span className="alert-count">
                {alerts.length}
              </span>
            )}
          </button>

        </nav>

        {/* ================================
            MY ELDERS
        ================================= */}

        {activeSection === "elders" && (

          <section className="caregiver-section">

            <div className="section-heading">

              <div>
                <span className="section-label">
                  YOUR ELDER PROFILES
                </span>

                <h2>
                  👥 My Elders
                </h2>

                <p>
                  Select an elder to view
                  their activity and progress.
                </p>
              </div>

              <div className="elder-count">
                <strong>
                  {elders.length}
                </strong>

                <span>
                  Elder{elders.length !== 1 ? "s" : ""}
                </span>
              </div>

            </div>

            {elders.length === 0 ? (

              <div className="empty-caregiver">

                <div className="empty-icon">
                  👥
                </div>

                <h3>
                  No elders found
                </h3>

                <p>
                  Elder accounts will appear
                  here when they are available.
                </p>

              </div>

            ) : (

              <div className="elder-grid">

                {elders.map((elder) => (

                  <article
                    className="elder-card"
                    key={elder.id}
                  >

                    <div className="elder-card-top">

                      <div className="elder-photo">

                        {elder.photoURL ? (
                          <img
                            src={elder.photoURL}
                            alt={
                              elder.name ||
                              "Elder"
                            }
                          />
                        ) : (
                          <span>
                            👤
                          </span>
                        )}

                      </div>

                      {elder.alert === true && (
                        <span className="elder-alert-badge">
                          🔔 Alert
                        </span>
                      )}

                    </div>

                    <div className="elder-card-content">

                      <h3>
                        {elder.name || "Elder"}
                      </h3>

                      <p className="elder-age">
                        Age:{" "}
                        {elder.age ||
                          "Not provided"}
                      </p>

                      <p className="elder-about">
                        {elder.about ||
                          "No profile information yet."}
                      </p>

                    </div>

                    <button
                      type="button"
                      className="elder-progress-button"
                      onClick={() =>
                        handleSelectElder(elder)
                      }
                    >
                      <span>
                        📊
                      </span>

                      View Progress

                      <span className="button-arrow">
                        →
                      </span>
                    </button>

                  </article>

                ))}

              </div>

            )}

          </section>

        )}

        {/* ================================
            PROGRESS
        ================================= */}

        {activeSection === "progress" && (

          <section className="caregiver-section">

            <div className="section-heading">

              <div>
                <span className="section-label">
                  COGNITIVE ACTIVITY
                </span>

                <h2>
                  📊 Elder Progress
                </h2>

                <p>
                  Review game activity and
                  performance.
                </p>
              </div>

            </div>

            {!selectedElder ? (

              <div className="select-elder">

                <div className="select-elder-icon">
                  👥
                </div>

                <h3>
                  Choose an Elder
                </h3>

                <p>
                  Select an elder from
                  <strong> My Elders </strong>
                  to view their progress.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setActiveSection("elders")
                  }
                >
                  Choose Elder
                </button>

              </div>

            ) : (

              <>

                {/* SELECTED ELDER */}

                <div className="selected-elder">

                  <div className="selected-elder-info">

                    <div className="selected-elder-avatar">
                      {selectedElder.photoURL ? (
                        <img
                          src={
                            selectedElder.photoURL
                          }
                          alt={
                            selectedElder.name ||
                            "Elder"
                          }
                        />
                      ) : (
                        "👤"
                      )}
                    </div>

                    <div>

                      <span className="selected-label">
                        Viewing progress for
                      </span>

                      <h3>
                        {selectedElder.name ||
                          "Elder"}
                      </h3>

                      <p>
                        {selectedElder.email ||
                          "Email not provided"}
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    className="change-elder-button"
                    onClick={() =>
                      setActiveSection("elders")
                    }
                  >
                    Change Elder
                  </button>

                </div>

                {/* STATS */}

                <div className="caregiver-stats">

                  <div className="caregiver-stat-card">

                    <div className="stat-icon">
                      🎮
                    </div>

                    <div>
                      <strong>
                        {totalActivities}
                      </strong>

                      <span>
                        Activities
                      </span>
                    </div>

                  </div>

                  <div className="caregiver-stat-card">

                    <div className="stat-icon">
                      🎯
                    </div>

                    <div>
                      <strong>
                        {averageAccuracy}%
                      </strong>

                      <span>
                        Average Accuracy
                      </span>
                    </div>

                  </div>

                </div>

                {/* HISTORY */}

                {elderProgress.length === 0 ? (

                  <div className="empty-caregiver">

                    <div className="empty-icon">
                      🧠
                    </div>

                    <h3>
                      No progress yet
                    </h3>

                    <p>
                      Game activity will appear
                      here when results are available.
                    </p>

                  </div>

                ) : (

                  <div className="caregiver-history">

                    <div className="history-heading">
                      <h3>
                        Recent Game Activity
                      </h3>

                      <span>
                        {elderProgress.length} result
                        {elderProgress.length !== 1
                          ? "s"
                          : ""}
                      </span>
                    </div>

                    {elderProgress.map(
                      (result) => (

                        <div
                          className="caregiver-history-item"
                          key={result.id}
                        >

                          <div className="history-game-icon">
                            🎮
                          </div>

                          <div className="history-game-info">

                            <strong>
                              {result.gameType ||
                                "Cognitive Game"}
                            </strong>

                            <p>
                              Score:{" "}
                              {result.score ?? 0}
                            </p>

                          </div>

                          <div className="history-accuracy">

                            <strong>
                              {result.accuracy ?? 0}%
                            </strong>

                            <span>
                              Accuracy
                            </span>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}

              </>

            )}

          </section>

        )}

        {/* ================================
            ALERTS
        ================================= */}

        {activeSection === "alerts" && (

          <section className="caregiver-section">

            <div className="section-heading">

              <div>
                <span className="section-label">
                  IMPORTANT NOTICES
                </span>

                <h2>
                  🔔 Alerts
                </h2>

                <p>
                  Important notifications
                  requiring your attention.
                </p>
              </div>

            </div>

            {alerts.length === 0 ? (

              <div className="no-alerts">

                <div className="no-alerts-icon">
                  ✅
                </div>

                <h3>
                  Everything looks good
                </h3>

                <p>
                  There are currently no alerts
                  for your elders.
                </p>

              </div>

            ) : (

              <div className="alerts-list">

                {alerts.map((elder) => (

                  <div
                    className="alert-item"
                    key={elder.id}
                  >

                    <div className="alert-icon">
                      🔔
                    </div>

                    <div className="alert-content">

                      <strong>
                        {elder.name || "Elder"}
                      </strong>

                      <p>
                        This elder has an alert
                        requiring your attention.
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          handleSelectElder(elder)
                        }
                      >
                        View Elder Progress →
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </section>

        )}

      </main>

    </div>
  );
}

export default CaregiverDashboard;
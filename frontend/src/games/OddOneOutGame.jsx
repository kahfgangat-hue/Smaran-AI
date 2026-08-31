import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import app from "../../services/firebase";
import { analyzeGame } from "../../services/aiAnalysis";

import "./OddOneOutGame.css";

const TOTAL_ROUNDS = 5;

const SYMBOLS = [
  "🍎",
  "🍌",
  "🍊",
  "🍇",
  "🍉",
  "⭐",
  "❤️",
  "🔵",
  "🟢",
  "🔴",
  "🟡",
  "🟣",
  "🔺",
  "🐱",
  "🐶",
  "🐭",
  "🐰",
];

function shuffle(array) {
  return [...array].sort(
    () => Math.random() - 0.5
  );
}

function generateRound(round) {
  /*
    Round 1 = 4 items
    Round 2 = 5 items
    Round 3 = 6 items
    Round 4 = 7 items
    Round 5 = 8 items
  */

  const itemCount =
    round + 3;

  const shuffled =
    shuffle(SYMBOLS);

  const normal =
    shuffled[0];

  const odd =
    shuffled[1];

  const items =
    Array(itemCount).fill(
      normal
    );

  /*
    Put the odd item
    at a random position.
  */

  const oddIndex =
    Math.floor(
      Math.random() *
        itemCount
    );

  items[oddIndex] =
    odd;

  return {
    items,
    answer: odd,
  };
}

function OddOneOutGame() {
  const navigate = useNavigate();

  const auth = getAuth(app);
  const db = getFirestore(app);

  const [round, setRound] =
    useState(1);

  const [currentRound, setCurrentRound] =
    useState(() =>
      generateRound(1)
    );

  const [selectedAnswer, setSelectedAnswer] =
    useState("");

  const [score, setScore] =
    useState(0);

  const [correctTotal, setCorrectTotal] =
    useState(0);

  const [wrongTotal, setWrongTotal] =
    useState(0);

  const [message, setMessage] =
    useState("");

  const [phase, setPhase] =
    useState("playing");

  const [saving, setSaving] =
    useState(false);

  const [aiLoading, setAiLoading] =
    useState(false);

  const [aiAnalysis, setAiAnalysis] =
    useState("");

  const selectAnswer = (item) => {
    if (message) return;

    setSelectedAnswer(item);

    const isCorrect =
      item ===
      currentRound.answer;

    const newCorrect =
      correctTotal +
      (isCorrect ? 1 : 0);

    const newWrong =
      wrongTotal +
      (isCorrect ? 0 : 1);

    const points =
      round * 10;

    const newScore =
      score +
      (isCorrect
        ? points
        : 0);

    setCorrectTotal(
      newCorrect
    );

    setWrongTotal(
      newWrong
    );

    setScore(
      newScore
    );

    setMessage(
      isCorrect
        ? "Correct! 🎉"
        : "Not quite. Keep trying!"
    );
  };

  const nextRound = async () => {
    if (!selectedAnswer) {
      return;
    }

    if (
      round ===
      TOTAL_ROUNDS
    ) {
      const finalAccuracy =
        Math.round(
          (correctTotal /
            TOTAL_ROUNDS) *
            100
        );

      setSaving(true);

      try {
        const user =
          auth.currentUser;

        if (user) {
          await addDoc(
            collection(
              db,
              "memoryGameResults"
            ),
            {
              userId:
                user.uid,

              gameType:
                "Odd One Out",

              score:
                score,

              correctAnswers:
                correctTotal,

              wrongAnswers:
                wrongTotal,

              accuracy:
                finalAccuracy,

              totalRounds:
                TOTAL_ROUNDS,

              completedAt:
                serverTimestamp(),
            }
          );
        }
      } catch (error) {
        console.error(
          "Error saving Odd One Out:",
          error
        );
      }

      setSaving(false);

      setPhase("result");

      setAiLoading(true);

      try {
        const analysis =
          await analyzeGame({
            gameType:
              "Odd One Out",

            score:
              score,

            correctAnswers:
              correctTotal,

            wrongAnswers:
              wrongTotal,

            accuracy:
              finalAccuracy,

            totalRounds:
              TOTAL_ROUNDS,
          });

        setAiAnalysis(
          analysis
        );
      } catch (error) {
        console.error(
          "AI analysis failed:",
          error
        );

        setAiAnalysis(
          "Smaran AI could not generate an analysis right now. Please try again later."
        );
      }

      setAiLoading(false);

      return;
    }

    const nextRoundNumber =
      round + 1;

    setRound(
      nextRoundNumber
    );

    setCurrentRound(
      generateRound(
        nextRoundNumber
      )
    );

    setSelectedAnswer("");
    setMessage("");
  };

  const restartGame = () => {
    setRound(1);

    setCurrentRound(
      generateRound(1)
    );

    setSelectedAnswer("");

    setScore(0);

    setCorrectTotal(0);

    setWrongTotal(0);

    setMessage("");

    setSaving(false);

    setAiLoading(false);

    setAiAnalysis("");

    setPhase("playing");
  };

  const accuracy =
    correctTotal +
      wrongTotal ===
    0
      ? 0
      : Math.round(
          (correctTotal /
            (correctTotal +
              wrongTotal)) *
            100
        );

  if (
    phase === "playing"
  ) {
    return (
      <div className="odd-game">
        <div className="odd-container">

          <button
            className="odd-back"
            onClick={() =>
              navigate(
                "/elder/brain-games"
              )
            }
          >
            ← Back to Brain Games
          </button>

          <p className="odd-round">
            Round {round} /{" "}
            {TOTAL_ROUNDS}
          </p>

          <h1>
            🔍 Odd One Out
          </h1>

          <p className="odd-instruction">
            Find the object that
            is different.
          </p>

          <div className="odd-grid">

            {currentRound.items.map(
              (item, index) => (
                <button
                  key={index}
                  className={
                    selectedAnswer ===
                    item
                      ? "odd-item selected"
                      : "odd-item"
                  }
                  onClick={() =>
                    selectAnswer(
                      item
                    )
                  }
                >
                  {item}
                </button>
              )
            )}

          </div>

          {message && (
            <p className="odd-message">
              {message}
            </p>
          )}

          <button
            className="odd-submit"
            onClick={
              nextRound
            }
            disabled={
              !selectedAnswer ||
              saving
            }
          >
            {round ===
            TOTAL_ROUNDS
              ? "Finish Game"
              : "Next Round"}
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="odd-game">
      <div className="odd-container result-container">

        <div className="odd-result-icon">
          🎉
        </div>

        <h1>
          Game Complete!
        </h1>

        <p className="odd-final-score">
          Accuracy:{" "}
          {accuracy}%
        </p>

        <p>
          Score: {score}
        </p>

        <p>
          Correct Answers:{" "}
          {correctTotal}
        </p>

        <p>
          Wrong Answers:{" "}
          {wrongTotal}
        </p>

        <p>
          Rounds Completed:{" "}
          {TOTAL_ROUNDS} /{" "}
          {TOTAL_ROUNDS}
        </p>

        <div className="odd-ai">

          <h2>
            🧠 Smaran AI Analysis
          </h2>

          {aiLoading ? (
            <p>
              Smaran AI is analyzing
              your game...
            </p>
          ) : (
            <div>
              {aiAnalysis
                .split("\n")
                .map(
                  (line, index) => (
                    <p
                      key={index}
                    >
                      {line}
                    </p>
                  )
                )}
            </div>
          )}

        </div>

        <button
          className="odd-submit"
          onClick={
            restartGame
          }
        >
          Play Again
        </button>

        <button
          className="odd-back"
          onClick={() =>
            navigate(
              "/elder/brain-games"
            )
          }
        >
          Back to Brain Games
        </button>

      </div>
    </div>
  );
}

export default OddOneOutGame;
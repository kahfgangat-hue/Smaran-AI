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

import "./PatternMatchGame.css";

const TOTAL_ROUNDS = 5;

const SYMBOLS = [
  "🔴",
  "🔵",
  "🟢",
  "🟡",
  "🟣",
  "⭐",
  "❤️",
  "🔺",
];

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function generatePattern(round) {
  const length = round + 3;

  const symbolCount =
    round <= 2
      ? 2
      : round <= 4
      ? 3
      : 4;

  const selectedSymbols = shuffle(SYMBOLS).slice(
    0,
    symbolCount
  );

  const sequence = [];

  for (let i = 0; i < length; i++) {
    sequence.push(
      selectedSymbols[i % selectedSymbols.length]
    );
  }

  if (round >= 4 && Math.random() > 0.5) {
    sequence.reverse();
  }

  const answer = sequence.join(" ");

  const wrongAnswers = [];

  while (wrongAnswers.length < 3) {
    const wrong = [...sequence];

    const changeCount =
      round >= 4 ? 2 : 1;

    for (let i = 0; i < changeCount; i++) {
      const randomIndex = Math.floor(
        Math.random() * wrong.length
      );

      let replacement =
        selectedSymbols[
          Math.floor(
            Math.random() *
              selectedSymbols.length
          )
        ];

      if (
        replacement ===
        wrong[randomIndex]
      ) {
        replacement =
          SYMBOLS[
            Math.floor(
              Math.random() *
                SYMBOLS.length
            )
          ];
      }

      wrong[randomIndex] =
        replacement;
    }

    const wrongAnswer =
      wrong.join(" ");

    if (
      wrongAnswer !== answer &&
      !wrongAnswers.includes(
        wrongAnswer
      )
    ) {
      wrongAnswers.push(
        wrongAnswer
      );
    }
  }

  return {
    sequence,
    answer,
    options: shuffle([
      answer,
      ...wrongAnswers,
    ]),
  };
}

function PatternMatchGame() {
  const navigate = useNavigate();

  const auth = getAuth(app);
  const db = getFirestore(app);

  const [round, setRound] =
    useState(1);

  const [currentPattern, setCurrentPattern] =
    useState(() =>
      generatePattern(1)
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

  const selectAnswer = (answer) => {
    if (message) return;

    setSelectedAnswer(answer);

    const isCorrect =
      answer ===
      currentPattern.answer;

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

    setScore(newScore);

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
                "Pattern Match",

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
          "Error saving Pattern Match:",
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
              "Pattern Match",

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

    setCurrentPattern(
      generatePattern(
        nextRoundNumber
      )
    );

    setSelectedAnswer("");
    setMessage("");
  };

  const restartGame = () => {
    setRound(1);

    setCurrentPattern(
      generatePattern(1)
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
      <div className="pattern-game">
        <div className="pattern-container">

          <button
            className="pattern-back"
            onClick={() =>
              navigate(
                "/elder/brain-games"
              )
            }
          >
            ← Back to Brain Games
          </button>

          <p className="pattern-round">
            Round {round} /{" "}
            {TOTAL_ROUNDS}
          </p>

          <h1>
            🧩 Pattern Match
          </h1>

          <p className="pattern-instruction">
            Look at the pattern and
            choose the matching
            sequence.
          </p>

          <div className="pattern-display">
            {currentPattern.sequence.map(
              (symbol, index) => (
                <div
                  className="pattern-symbol"
                  key={index}
                >
                  {symbol}
                </div>
              )
            )}
          </div>

          <h2>
            Which pattern is correct?
          </h2>

          <div className="pattern-options">
            {currentPattern.options.map(
              (option, index) => (
                <button
                  key={index}
                  className={
                    selectedAnswer ===
                    option
                      ? "pattern-option selected"
                      : "pattern-option"
                  }
                  onClick={() =>
                    selectAnswer(
                      option
                    )
                  }
                >
                  {option}
                </button>
              )
            )}
          </div>

          {message && (
            <p className="pattern-message">
              {message}
            </p>
          )}

          <button
            className="pattern-submit"
            onClick={nextRound}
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
    <div className="pattern-game">
      <div className="pattern-container result-container">

        <div className="pattern-result-icon">
          🎉
        </div>

        <h1>
          Game Complete!
        </h1>

        <p className="pattern-final-score">
          Accuracy: {accuracy}%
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

        <div className="pattern-ai">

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
                    <p key={index}>
                      {line}
                    </p>
                  )
                )}
            </div>
          )}

        </div>

        <button
          className="pattern-submit"
          onClick={restartGame}
        >
          Play Again
        </button>

        <button
          className="pattern-back"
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

export default PatternMatchGame;
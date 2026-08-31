import "./SequenceMemoryGame.css";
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

const SYMBOLS = [
  "🍎",
  "🍌",
  "⭐",
  "🔵",
  "🟢",
  "🔴",
  "🟡",
  "🟣",
  "❤️",
  "🔺",
];

const TOTAL_ROUNDS = 5;

function generateSequence(length) {
  return [...SYMBOLS]
    .sort(() => Math.random() - 0.5)
    .slice(0, length);
}

function SequenceMemoryGame() {
  const navigate = useNavigate();

  const auth = getAuth(app);
  const db = getFirestore(app);

  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState("memorize");

  const [sequence, setSequence] = useState(
    generateSequence(3)
  );

  const [userSequence, setUserSequence] = useState([]);

  const [score, setScore] = useState(0);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [wrongTotal, setWrongTotal] = useState(0);

  const [started, setStarted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [message, setMessage] = useState("");

  const beginRound = () => {
    setStarted(true);
    setMessage("");

    setTimeout(() => {
      setPhase("answer");
      setStarted(false);
    }, 5000);
  };

  const selectSymbol = (symbol) => {
    if (userSequence.length >= sequence.length) {
      return;
    }

    setUserSequence([
      ...userSequence,
      symbol,
    ]);
  };

  const clearSequence = () => {
    setUserSequence([]);
    setMessage("");
  };

  const submitSequence = async () => {
    const isCorrect =
      userSequence.length === sequence.length &&
      userSequence.every(
        (symbol, index) =>
          symbol === sequence[index]
      );

    const newCorrect =
      correctTotal + (isCorrect ? 1 : 0);

    const newWrong =
      wrongTotal + (isCorrect ? 0 : 1);

    const roundScore = isCorrect ? 30 : 0;

    const newScore = score + roundScore;

    setScore(newScore);
    setCorrectTotal(newCorrect);
    setWrongTotal(newWrong);

    setMessage(
      isCorrect
        ? "Correct!"
        : "Not quite. Keep trying!"
    );

    if (round === TOTAL_ROUNDS) {
      const finalAccuracy = Math.round(
        (newCorrect / TOTAL_ROUNDS) * 100
      );

      setSaving(true);

      try {
        const user = auth.currentUser;

        if (user) {
          await addDoc(
            collection(
              db,
              "memoryGameResults"
            ),
            {
              userId: user.uid,
              gameType: "Sequence Recall",
              score: newScore,
              correctAnswers: newCorrect,
              wrongAnswers: newWrong,
              accuracy: finalAccuracy,
              totalRounds: TOTAL_ROUNDS,
              completedAt:
                serverTimestamp(),
            }
          );
        }
      } catch (error) {
        console.error(
          "Error saving sequence game:",
          error
        );
      }

      setSaving(false);
      setPhase("result");
      setAiLoading(true);

      try {
        const analysis = await analyzeGame({
          gameType: "Sequence Recall",
          score: newScore,
          correctAnswers: newCorrect,
          wrongAnswers: newWrong,
          accuracy: finalAccuracy,
          totalRounds: TOTAL_ROUNDS,
        });

        setAiAnalysis(analysis);
      } catch (error) {
        console.error(
          "AI analysis failed:",
          error
        );

        setAiAnalysis(
          "Smaran AI could not generate an analysis right now."
        );
      }

      setAiLoading(false);

      return;
    }

    const nextRound = round + 1;

    const nextLength =
      nextRound >= 5
        ? 7
        : nextRound >= 3
        ? 5
        : 3;

    setRound(nextRound);

    setSequence(
      generateSequence(nextLength)
    );

    setUserSequence([]);
    setMessage("");
    setPhase("memorize");
  };

  const restartGame = () => {
    setRound(1);

    setSequence(
      generateSequence(3)
    );

    setUserSequence([]);

    setScore(0);
    setCorrectTotal(0);
    setWrongTotal(0);

    setStarted(false);
    setSaving(false);

    setAiAnalysis("");
    setAiLoading(false);

    setMessage("");

    setPhase("memorize");
  };

  const accuracy =
    correctTotal + wrongTotal === 0
      ? 0
      : Math.round(
          (correctTotal /
            (correctTotal + wrongTotal)) *
            100
        );

  if (phase === "memorize") {
    return (
      <div className="memory-game">
        <div className="game-container">

          <p className="round-label">
            Round {round} / {TOTAL_ROUNDS}
          </p>

          <h1>
            Remember the Sequence
          </h1>

          <p className="instruction">
            Look carefully and remember the order.
          </p>

          <div className="object-grid">

            {sequence.map(
              (symbol, index) => (
                <div
                  className="memory-object"
                  key={index}
                >
                  <span>
                    {symbol}
                  </span>
                </div>
              )
            )}

          </div>

          {!started && (
            <button
              className="submit-button"
              onClick={beginRound}
            >
              Start Sequence Timer
            </button>
          )}

          {started && (
            <h2>
              Remember the sequence...
            </h2>
          )}

        </div>
      </div>
    );
  }

  if (phase === "answer") {
    return (
      <div className="memory-game">
        <div className="game-container">

          <p className="round-label">
            Round {round} / {TOTAL_ROUNDS}
          </p>

          <h1>
            What Was the Sequence?
          </h1>

          <p className="instruction">
            Tap the symbols in the same order you saw them.
          </p>

          <div className="answer-grid">

            {SYMBOLS.map(
              (symbol, index) => (
                <button
                  key={index}
                  className={
                    userSequence.includes(symbol)
                      ? "answer-object selected"
                      : "answer-object"
                  }
                  onClick={() =>
                    selectSymbol(symbol)
                  }
                  disabled={
                    userSequence.length >=
                    sequence.length
                  }
                >
                  <span>
                    {symbol}
                  </span>
                </button>
              )
            )}

          </div>

          <div className="selected-sequence">

            {userSequence.map(
              (symbol, index) => (
                <span key={index}>
                  {symbol}
                </span>
              )
            )}

          </div>

          <button
            className="back-button"
            onClick={clearSequence}
            disabled={
              userSequence.length === 0
            }
          >
            Clear
          </button>

          <button
            className="submit-button"
            onClick={submitSequence}
            disabled={
              saving ||
              userSequence.length !==
                sequence.length
            }
          >
            {saving
              ? "Checking..."
              : "Submit Sequence"}
          </button>

          {message && (
            <p className="instruction">
              {message}
            </p>
          )}

        </div>
      </div>
    );
  }

  return (
    <div className="memory-game">
      <div className="game-container result-container">

        <div className="result-icon">
          🎉
        </div>

        <h1>
          Game Complete!
        </h1>

        <p className="final-score">
          Accuracy: {accuracy}%
        </p>

        <p>
          Score: {score}
        </p>

        <p>
          Correct Sequences: {correctTotal}
        </p>

        <p>
          Wrong Sequences: {wrongTotal}
        </p>

        <p>
          Rounds Completed: {TOTAL_ROUNDS} /{" "}
          {TOTAL_ROUNDS}
        </p>

        <div className="ai-analysis">

          <h2>
            🧠 Smaran AI Analysis
          </h2>

          {aiLoading ? (
            <p>
              Smaran AI is analyzing your game...
            </p>
          ) : (
            <div className="ai-analysis-text">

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
          className="submit-button"
          onClick={restartGame}
        >
          Play Again
        </button>

        <button
          className="back-button"
          onClick={() =>
            navigate("/elder/memory-game")
          }
        >
          Back to Memory Games
        </button>

      </div>
    </div>
  );
}

export default SequenceMemoryGame;
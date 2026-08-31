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

import "./NumberGame.css";

const TOTAL_ROUNDS = 5;

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function generateRound(round) {
  const length = round + 2;

  const numbers = Array.from(
    { length },
    () => Math.floor(Math.random() * 9) + 1
  );

  const correctAnswer = numbers.join("");

  const options = new Set();
  options.add(correctAnswer);

  while (options.size < 4) {
    const wrongNumbers = [...numbers];

    const position = Math.floor(
      Math.random() * wrongNumbers.length
    );

    let newNumber = Math.floor(
      Math.random() * 9
    ) + 1;

    while (
      newNumber === wrongNumbers[position]
    ) {
      newNumber =
        Math.floor(Math.random() * 9) + 1;
    }

    wrongNumbers[position] = newNumber;

    options.add(wrongNumbers.join(""));
  }

  return {
    numbers,
    answer: correctAnswer,
    options: shuffleArray([...options]),
  };
}

function NumberGame() {
  const navigate = useNavigate();

  const auth = getAuth(app);
  const db = getFirestore(app);

  const [round, setRound] = useState(1);
  const [gameRound, setGameRound] = useState(
    () => generateRound(1)
  );

  const [selectedAnswer, setSelectedAnswer] =
    useState("");

  const [score, setScore] = useState(0);
  const [correctTotal, setCorrectTotal] =
    useState(0);
  const [wrongTotal, setWrongTotal] =
    useState(0);

  const [message, setMessage] = useState("");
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
      answer === gameRound.answer;

    const newCorrect =
      correctTotal +
      (isCorrect ? 1 : 0);

    const newWrong =
      wrongTotal +
      (isCorrect ? 0 : 1);

    const newScore =
      score +
      (isCorrect ? round * 20 : 0);

    setCorrectTotal(newCorrect);
    setWrongTotal(newWrong);
    setScore(newScore);

    setMessage(
      isCorrect
        ? "Correct! 🎉"
        : "Not quite. Keep trying!"
    );
  };

  const nextRound = async () => {
    if (round === TOTAL_ROUNDS) {
      const finalCorrect =
        correctTotal;

      const finalAccuracy = Math.round(
        (finalCorrect / TOTAL_ROUNDS) *
          100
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
              gameType: "Number Game",
              score: score,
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
          "Error saving Number Game:",
          error
        );
      }

      setSaving(false);
      setPhase("result");
      setAiLoading(true);

      try {
        const analysis =
          await analyzeGame({
            gameType: "Number Game",
            score: score,
            correctAnswers:
              correctTotal,
            wrongAnswers:
              wrongTotal,
            accuracy:
              finalAccuracy,
            totalRounds:
              TOTAL_ROUNDS,
          });

        setAiAnalysis(analysis);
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

    setRound(nextRoundNumber);

    setGameRound(
      generateRound(
        nextRoundNumber
      )
    );

    setSelectedAnswer("");
    setMessage("");
  };

  const restartGame = () => {
    setRound(1);

    setGameRound(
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
    correctTotal + wrongTotal === 0
      ? 0
      : Math.round(
          (correctTotal /
            (correctTotal +
              wrongTotal)) *
            100
        );

  if (phase === "playing") {
    return (
      <div className="number-game">
        <div className="number-container">

          <button
            type="button"
            className="number-back"
            onClick={() =>
              navigate(
                "/elder/learning-games"
              )
            }
          >
            ← Back to Learning Games
          </button>

          <p className="number-round">
            Round {round} /{" "}
            {TOTAL_ROUNDS}
          </p>

          <h1>
            🔢 Number Game
          </h1>

          <p className="number-instruction">
            Remember the numbers and
            choose the correct sequence.
          </p>

          <p className="number-difficulty">
            Difficulty:{" "}
            {round === 1
              ? "Easy"
              : round === 2
              ? "Easy"
              : round === 3
              ? "Medium"
              : round === 4
              ? "Hard"
              : "Very Hard"}
          </p>

          <div className="number-display">
            {gameRound.numbers.map(
              (number, index) => (
                <div
                  className="number-box"
                  key={index}
                >
                  {number}
                </div>
              )
            )}
          </div>

          <h2>
            Which sequence is correct?
          </h2>

          <div className="number-options">
            {gameRound.options.map(
              (option, index) => (
                <button
                  type="button"
                  key={index}
                  className={
                    selectedAnswer ===
                    option
                      ? "number-option selected"
                      : "number-option"
                  }
                  onClick={() =>
                    selectAnswer(option)
                  }
                >
                  {option}
                </button>
              )
            )}
          </div>

          {message && (
            <p className="number-message">
              {message}
            </p>
          )}

          <button
            type="button"
            className="number-submit"
            onClick={nextRound}
            disabled={
              !selectedAnswer ||
              saving
            }
          >
            {round === TOTAL_ROUNDS
              ? "Finish Game"
              : "Next Round"}
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="number-game">
      <div className="number-container result-container">

        <div className="number-result-icon">
          🎉
        </div>

        <h1>
          Game Complete!
        </h1>

        <p className="number-final-score">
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

        <div className="number-ai">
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
          type="button"
          className="number-submit"
          onClick={restartGame}
        >
          Play Again
        </button>

        <button
          type="button"
          className="number-back"
          onClick={() =>
            navigate(
              "/elder/learning-games"
            )
          }
        >
          Back to Learning Games
        </button>

      </div>
    </div>
  );
}

export default NumberGame;
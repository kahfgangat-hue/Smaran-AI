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

import "./WordGame.css";

const TOTAL_ROUNDS = 5;

const WORD_POOL = [
  "APPLE",
  "HOUSE",
  "CHAIR",
  "FLOWER",
  "GARDEN",
  "SCHOOL",
  "RIVER",
  "MOUNTAIN",
  "FAMILY",
  "WINDOW",
  "MARKET",
  "DOCTOR",
  "BOTTLE",
  "CAMERA",
  "ORANGE",
  "BANANA",
  "TEMPLE",
  "FRIEND",
  "TRAVEL",
  "SUNSHINE",
];

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function generateRound(round) {
  const wordCount = round + 2;

  const shuffledWords =
    shuffleArray(WORD_POOL);

  const words =
    shuffledWords.slice(
      0,
      wordCount
    );

  const correctAnswer =
    words.join(" ");

  const options = new Set();

  options.add(correctAnswer);

  while (options.size < 4) {
    const wrongWords =
      [...words];

    const firstIndex =
      Math.floor(
        Math.random() *
          wrongWords.length
      );

    const secondIndex =
      Math.floor(
        Math.random() *
          wrongWords.length
      );

    [
      wrongWords[firstIndex],
      wrongWords[secondIndex],
    ] = [
      wrongWords[secondIndex],
      wrongWords[firstIndex],
    ];

    options.add(
      wrongWords.join(" ")
    );
  }

  return {
    words,
    answer: correctAnswer,
    options: shuffleArray(
      [...options]
    ),
  };
}

function WordGame() {
  const navigate = useNavigate();

  const auth = getAuth(app);
  const db = getFirestore(app);

  const [round, setRound] = useState(1);

  const [gameRound, setGameRound] =
    useState(
      () => generateRound(1)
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
      answer === gameRound.answer;

    const newCorrect =
      correctTotal +
      (isCorrect ? 1 : 0);

    const newWrong =
      wrongTotal +
      (isCorrect ? 0 : 1);

    const newScore =
      score +
      (isCorrect
        ? round * 20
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
    if (round === TOTAL_ROUNDS) {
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
              userId: user.uid,
              gameType:
                "Word Game",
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
          "Error saving Word Game:",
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
              "Word Game",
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

  if (phase === "playing") {
    return (
      <div className="word-game">
        <div className="word-container">

          <button
            type="button"
            className="word-back"
            onClick={() =>
              navigate(
                "/elder/learning-games"
              )
            }
          >
            ← Back to Learning Games
          </button>

          <p className="word-round">
            Round {round} /{" "}
            {TOTAL_ROUNDS}
          </p>

          <h1>
            🔤 Word Game
          </h1>

          <p className="word-instruction">
            Remember the words and
            choose the correct order.
          </p>

          <p className="word-difficulty">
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

          <div className="word-display">
            {gameRound.words.map(
              (word, index) => (
                <div
                  className="word-box"
                  key={index}
                >
                  {word}
                </div>
              )
            )}
          </div>

          <h2>
            Which order is correct?
          </h2>

          <div className="word-options">
            {gameRound.options.map(
              (option, index) => (
                <button
                  type="button"
                  key={index}
                  className={
                    selectedAnswer ===
                    option
                      ? "word-option selected"
                      : "word-option"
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
            <p className="word-message">
              {message}
            </p>
          )}

          <button
            type="button"
            className="word-submit"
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
    <div className="word-game">
      <div className="word-container result-container">

        <div className="word-result-icon">
          🎉
        </div>

        <h1>
          Game Complete!
        </h1>

        <p className="word-final-score">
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

        <div className="word-ai">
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
          className="word-submit"
          onClick={restartGame}
        >
          Play Again
        </button>

        <button
          type="button"
          className="word-back"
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

export default WordGame;
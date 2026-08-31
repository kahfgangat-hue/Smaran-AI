import "./ObjectRecallGame.css";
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

const OBJECTS = [
  { name: "Apple", emoji: "🍎" },
  { name: "Banana", emoji: "🍌" },
  { name: "Cup", emoji: "☕" },
  { name: "Key", emoji: "🔑" },
  { name: "Book", emoji: "📖" },
  { name: "Glasses", emoji: "👓" },
  { name: "Pen", emoji: "🖊️" },
  { name: "Bottle", emoji: "🧴" },
  { name: "Ball", emoji: "⚽" },
  { name: "Phone", emoji: "📱" },
];

const TOTAL_ROUNDS = 5;

function randomObjects(count) {
  return [...OBJECTS]
    .sort(() => Math.random() - 0.5)
    .slice(0, count);
}

function createAnswers(correctObjects) {
  const wrongObjects = OBJECTS
    .filter(
      (object) =>
        !correctObjects.some(
          (correct) =>
            correct.name === object.name
        )
    )
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  return [
    ...correctObjects,
    ...wrongObjects,
  ].sort(() => Math.random() - 0.5);
}

function ObjectRecallGame() {
  const navigate = useNavigate();

  const auth = getAuth(app);
  const db = getFirestore(app);

  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState("memorize");

  const [roundObjects, setRoundObjects] =
    useState(randomObjects(3));

  const [answers, setAnswers] = useState([]);
  const [selectedAnswers, setSelectedAnswers] =
    useState([]);

  const [score, setScore] = useState(0);
  const [correctTotal, setCorrectTotal] =
    useState(0);
  const [wrongTotal, setWrongTotal] =
    useState(0);

  const [started, setStarted] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [aiAnalysis, setAiAnalysis] =
    useState("");

  const [aiLoading, setAiLoading] =
    useState(false);

  const beginRound = () => {
    setStarted(true);

    setTimeout(() => {
      setAnswers(
        createAnswers(roundObjects)
      );

      setPhase("answer");
      setStarted(false);
    }, 5000);
  };

  const selectAnswer = (name) => {
    if (selectedAnswers.includes(name)) {
      setSelectedAnswers(
        selectedAnswers.filter(
          (item) => item !== name
        )
      );
    } else {
      setSelectedAnswers([
        ...selectedAnswers,
        name,
      ]);
    }
  };

  const submitAnswer = async () => {
    const correctNames =
      roundObjects.map(
        (object) => object.name
      );

    const correct =
      selectedAnswers.filter(
        (name) =>
          correctNames.includes(name)
      ).length;

    const wrong =
      selectedAnswers.filter(
        (name) =>
          !correctNames.includes(name)
      ).length;

    const roundScore = Math.max(
      0,
      correct * 10 - wrong * 5
    );

    const newScore =
      score + roundScore;

    const newCorrect =
      correctTotal + correct;

    const newWrong =
      wrongTotal + wrong;

    setScore(newScore);
    setCorrectTotal(newCorrect);
    setWrongTotal(newWrong);

    if (round === TOTAL_ROUNDS) {
      const totalAnswered =
        newCorrect + newWrong;

      const finalAccuracy =
        totalAnswered === 0
          ? 0
          : Math.round(
              (newCorrect /
                totalAnswered) *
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
              gameType: "Object Recall",
              score: newScore,
              correctAnswers:
                newCorrect,
              wrongAnswers:
                newWrong,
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
          "Error saving object recall game:",
          error
        );
      }

      setSaving(false);

      setPhase("result");
      setAiLoading(true);

      try {
        const analysis =
          await analyzeGame({
            gameType: "Object Recall",
            score: newScore,
            correctAnswers:
              newCorrect,
            wrongAnswers:
              newWrong,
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

    const nextRound =
      round + 1;

    const objectCount =
      nextRound >= 5
        ? 5
        : nextRound >= 3
        ? 4
        : 3;

    setRound(nextRound);

    setRoundObjects(
      randomObjects(objectCount)
    );

    setSelectedAnswers([]);
    setAnswers([]);
    setStarted(false);
    setPhase("memorize");
  };

  const restartGame = () => {
    setRound(1);

    setRoundObjects(
      randomObjects(3)
    );

    setAnswers([]);
    setSelectedAnswers([]);

    setScore(0);
    setCorrectTotal(0);
    setWrongTotal(0);

    setStarted(false);
    setSaving(false);

    setAiAnalysis("");
    setAiLoading(false);

    setPhase("memorize");
  };

  const totalAnswered =
    correctTotal + wrongTotal;

  const accuracy =
    totalAnswered === 0
      ? 0
      : Math.round(
          (correctTotal /
            totalAnswered) *
            100
        );

  if (phase === "memorize") {
    return (
      <div className="memory-game">
        <div className="game-container">

          <p className="round-label">
            Round {round} of{" "}
            {TOTAL_ROUNDS}
          </p>

          <h1>
            Remember These
          </h1>

          <p className="instruction">
            Look carefully and remember
            these objects.
          </p>

          <div className="object-grid">
            {roundObjects.map(
              (object) => (
                <div
                  className="memory-object"
                  key={object.name}
                >
                  <span>
                    {object.emoji}
                  </span>

                  <strong>
                    {object.name}
                  </strong>
                </div>
              )
            )}
          </div>

          {!started && (
            <button
              className="submit-button"
              onClick={beginRound}
            >
              Start Memory Timer
            </button>
          )}

          {started && (
            <h2>
              Remember them...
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
            Round {round} of{" "}
            {TOTAL_ROUNDS}
          </p>

          <h1>
            What Did You See?
          </h1>

          <p className="instruction">
            Select all the objects
            you remember.
          </p>

          <div className="answer-grid">
            {answers.map(
              (object) => (
                <button
                  key={object.name}
                  className={
                    selectedAnswers.includes(
                      object.name
                    )
                      ? "answer-object selected"
                      : "answer-object"
                  }
                  onClick={() =>
                    selectAnswer(
                      object.name
                    )
                  }
                >
                  <span>
                    {object.emoji}
                  </span>

                  <strong>
                    {object.name}
                  </strong>
                </button>
              )
            )}
          </div>

          <button
            className="submit-button"
            onClick={submitAnswer}
            disabled={saving}
          >
            {saving
              ? "Saving Result..."
              : "Submit Answer"}
          </button>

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

        <div className="ai-analysis">

          <h2>
            🧠 Smaran AI Analysis
          </h2>

          {aiLoading ? (
            <p>
              Smaran AI is analyzing
              your game...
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
            navigate(
              "/elder/memory-game"
            )
          }
        >
          Back to Memory Games
        </button>

      </div>
    </div>
  );
}

export default ObjectRecallGame;
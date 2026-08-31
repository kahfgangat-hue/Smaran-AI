import {
  useCallback,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { Chess } from "chess.js";

import { getAuth } from "firebase/auth";

import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from "firebase/firestore";

import app from "../../services/firebase";

import { analyzeGame } from "../../services/aiAnalysis";

import "./ChessPuzzleGame.css";


/* =========================================================
   FIREBASE
========================================================= */

const auth = getAuth(app);
const db = getFirestore(app);


/* =========================================================
   CHESS PIECES
========================================================= */

const PIECES = {
  w: {
    p: "♙",
    r: "♖",
    n: "♘",
    b: "♗",
    q: "♕",
    k: "♔",
  },

  b: {
    p: "♟",
    r: "♜",
    n: "♞",
    b: "♝",
    q: "♛",
    k: "♚",
  },
};


/* =========================================================
   SHUFFLE
========================================================= */

function shuffleArray(items) {
  const result = [...items];

  for (
    let index = result.length - 1;
    index > 0;
    index -= 1
  ) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1)
    );

    const temp = result[index];

    result[index] =
      result[randomIndex];

    result[randomIndex] =
      temp;
  }

  return result;
}


/* =========================================================
   FORK PUZZLES
========================================================= */

const FORK_PUZZLES = [

  {
    id: "fork-1",

    fen:
      "2q1k3/8/8/5N2/8/8/8/K7 w - - 0 1",

    moves: [
      "f5d6",
    ],

    rating: 200,

    theme: "Fork",

    explanation:
      "Move the knight to d6. It attacks both the king on e8 and the queen on c8.",
  },


  {
    id: "fork-2",

    fen:
      "2q1k3/1N6/8/8/8/8/8/K7 w - - 0 1",

    moves: [
      "b7d6",
    ],

    rating: 200,

    theme: "Fork",

    explanation:
      "Move the knight to d6 to attack the king and queen at the same time.",
  },


  {
    id: "fork-3",

    fen:
      "2q1k3/8/8/8/2N5/8/8/K7 w - - 0 1",

    moves: [
      "c4d6",
    ],

    rating: 200,

    theme: "Fork",

    explanation:
      "The knight jumps to d6 and forks the king and queen.",
  },


  {
    id: "fork-4",

    fen:
      "2q1k3/8/8/8/4N3/8/8/K7 w - - 0 1",

    moves: [
      "e4d6",
    ],

    rating: 200,

    theme: "Fork",

    explanation:
      "Move the knight to d6. This attacks the king and the queen.",
  },


  {
    id: "fork-5",

    fen:
      "2q1k3/5N2/8/8/8/8/8/K7 w - - 0 1",

    moves: [
      "f7d6",
    ],

    rating: 200,

    theme: "Fork",

    explanation:
      "The knight moves to d6, attacking both the king and queen.",
  },

];


/* =========================================================
   LAWNMOWER MATE PUZZLES

   Beginner queen + king checkmates.

   The queen moves next to the enemy king.

   The friendly king protects the queen.
========================================================= */

const LAWNMOWER_PUZZLES = [

  {
    id: "lawnmower-1",

    fen:
      "7k/5K2/6Q1/8/8/8/8/8 w - - 0 1",

    moves: [
      "g6g8",
    ],

    rating: 200,

    theme: "Lawnmower Mate",

    explanation:
      "Move the queen to g8. Your king protects the queen and the black king has no escape.",
  },


  {
    id: "lawnmower-2",

    fen:
      "k7/8/2K5/1Q6/8/8/8/8 w - - 0 1",

    moves: [
      "b5b8",
    ],

    rating: 200,

    theme: "Lawnmower Mate",

    explanation:
      "Move the queen to b8. Your king protects the queen and traps the king in the corner.",
  },


  {
    id: "lawnmower-3",

    fen:
      "7k/8/5K2/6Q1/8/8/8/8 w - - 0 1",

    moves: [
      "g5g8",
    ],

    rating: 200,

    theme: "Lawnmower Mate",

    explanation:
      "Move the queen to g8 for a simple king and queen checkmate.",
  },


  {
    id: "lawnmower-4",

    fen:
      "k7/8/2K5/2Q5/8/8/8/8 w - - 0 1",

    moves: [
      "c5c8",
    ],

    rating: 200,

    theme: "Lawnmower Mate",

    explanation:
      "Move the queen to c8. The king protects the queen and the black king is trapped.",
  },


  {
    id: "lawnmower-5",

    fen:
      "7k/8/5K2/6Q1/8/8/8/8 w - - 0 1",

    moves: [
      "g5g8",
    ],

    rating: 200,

    theme: "Lawnmower Mate",

    explanation:
      "Bring the queen to g8 while your king protects it.",
  },

];


/* =========================================================
   BACK RANK MATE PUZZLES
========================================================= */

const BACK_RANK_PUZZLES = [

  {
    id: "backrank-1",

    fen:
      "6k1/5ppp/8/8/8/8/8/4R2K w - - 0 1",

    moves: [
      "e1e8",
    ],

    rating: 200,

    theme: "Back Rank Mate",

    explanation:
      "Move the rook to e8. The black king is trapped by its own pawns.",
  },


  {
    id: "backrank-2",

    fen:
      "k7/ppp5/8/8/8/8/7K/7R w - - 0 1",

    moves: [
      "h1h8",
    ],

    rating: 200,

    theme: "Back Rank Mate",

    explanation:
      "Move the rook to h8. The rook attacks across the back rank while the pawns trap the king.",
  },


  {
    id: "backrank-3",

    fen:
      "7k/5ppp/8/8/8/8/8/3R3K w - - 0 1",

    moves: [
      "d1d8",
    ],

    rating: 200,

    theme: "Back Rank Mate",

    explanation:
      "Move the rook to d8. The black king is trapped behind its own pawns.",
  },


  {
    id: "backrank-4",

    fen:
      "k7/ppp5/8/8/8/8/8/R6K w - - 0 1",

    moves: [
      "a1a8",
    ],

    rating: 200,

    theme: "Back Rank Mate",

    explanation:
      "Move the rook to a8. The rook gives check while the pawns prevent the king from escaping.",
  },


  {
    id: "backrank-5",

    fen:
      "7k/5ppp/8/8/8/8/7K/1R6 w - - 0 1",

    moves: [
      "b1b8",
    ],

    rating: 200,

    theme: "Back Rank Mate",

    explanation:
      "Move the rook to b8. The rook checks across the back rank and the king is trapped.",
  },

];


/* =========================================================
   CATEGORY BANK
========================================================= */

const CATEGORY_BANKS = [

  FORK_PUZZLES,

  LAWNMOWER_PUZZLES,

  BACK_RANK_PUZZLES,

];


/* =========================================================
   CREATE INITIAL GAME

   IMPORTANT:

   This happens outside useEffect.

   Therefore there is no:

   "Calling setState synchronously within an effect"

   warning.
========================================================= */

function createInitialGame() {

  const firstCategory =
    shuffleArray(
      CATEGORY_BANKS[0]
    );

  const firstPuzzle =
    firstCategory[0];

  const firstGame =
    new Chess(
      firstPuzzle.fen
    );

  return {
    puzzle: firstPuzzle,
    game: firstGame,
    decks: [
      firstCategory,
      shuffleArray(
        CATEGORY_BANKS[1]
      ),
      shuffleArray(
        CATEGORY_BANKS[2]
      ),
    ],
    positions: [
      1,
      0,
      0,
    ],
  };
}


/* =========================================================
   PARSE MOVE
========================================================= */

function parseMove(moveString) {

  if (
    typeof moveString !==
      "string" ||
    moveString.length < 4
  ) {
    return null;
  }

  return {
    from:
      moveString.substring(
        0,
        2
      ),

    to:
      moveString.substring(
        2,
        4
      ),

    promotion:
      moveString.length >= 5
        ? moveString.substring(
            4,
            5
          )
        : undefined,
  };
}


/* =========================================================
   DIFFICULTY
========================================================= */

function getDifficulty(
  rating
) {

  const numericRating =
    Number(rating) || 200;

  if (
    numericRating <= 300
  ) {
    return "Beginner";
  }

  if (
    numericRating <= 800
  ) {
    return "Easy";
  }

  return "Medium";
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

function ChessPuzzleGame() {

  const navigate =
    useNavigate();


  /* =======================================================
     INITIAL GAME

     Lazy initialization means this is created only when
     the component initializes.
  ======================================================= */

  const initialGame =
    useState(
      createInitialGame
    )[0];


  /* =======================================================
     DECK REF

     Using refs means changing the deck does NOT cause
     unnecessary board rerenders.
  ======================================================= */

  const deckRef =
    useRef(
      initialGame.decks
    );


  const positionsRef =
    useRef(
      initialGame.positions
    );


  const categoryRef =
    useRef(0);


  /* =======================================================
     GAME STATE
  ======================================================= */

  const [puzzle, setPuzzle] =
    useState(
      initialGame.puzzle
    );


  const [game, setGame] =
    useState(
      initialGame.game
    );


  const [
    selectedSquare,
    setSelectedSquare,
  ] = useState(null);


  const [message, setMessage] =
    useState("");


  const [score, setScore] =
    useState(0);


  const [
    correctTotal,
    setCorrectTotal,
  ] = useState(0);


  const [
    wrongTotal,
    setWrongTotal,
  ] = useState(0);


  const [phase, setPhase] =
    useState("playing");


  const [
    loadingPuzzle,
    setLoadingPuzzle,
  ] = useState(false);


  const [saving, setSaving] =
    useState(false);


  const [
    aiLoading,
    setAiLoading,
  ] = useState(false);


  const [
    aiAnalysis,
    setAiAnalysis,
  ] = useState("");


  /* =======================================================
     GET NEXT PUZZLE

     CATEGORY ORDER:

       0 = FORK
       1 = LAWNMOWER
       2 = BACK RANK

     Then repeat.
  ======================================================= */

  const getNextPuzzle =
    useCallback(() => {

      const nextCategory =
        (
          categoryRef.current +
          1
        ) %
        CATEGORY_BANKS.length;


      categoryRef.current =
        nextCategory;


      let deck =
        deckRef.current[
          nextCategory
        ];


      let position =
        positionsRef.current[
          nextCategory
        ];


      /*
       * If all five puzzles in this category
       * have been used, reshuffle that category.
       */

      if (
        position >=
        deck.length
      ) {

        deck =
          shuffleArray(
            CATEGORY_BANKS[
              nextCategory
            ]
          );


        deckRef.current[
          nextCategory
        ] =
          deck;


        position = 0;
      }


      const nextPuzzle =
        deck[position];


      positionsRef.current[
        nextCategory
      ] =
        position + 1;


      const nextGame =
        new Chess(
          nextPuzzle.fen
        );


      return {
        puzzle:
          nextPuzzle,

        game:
          nextGame,
      };

    }, []);


  /* =======================================================
     FINISH GAME
  ======================================================= */

  const finishGame =
    useCallback(
      async (
        finalScore,
        finalCorrect,
        finalWrong,
        currentPuzzle
      ) => {

        const totalAnswered =
          finalCorrect +
          finalWrong;


        const finalAccuracy =
          totalAnswered === 0
            ? 0
            : Math.round(
                (
                  finalCorrect /
                  totalAnswered
                ) *
                100
              );


        setPhase(
          "result"
        );


        setSaving(
          true
        );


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
                  "Chess Puzzle",

                score:
                  finalScore,

                correctAnswers:
                  finalCorrect,

                wrongAnswers:
                  finalWrong,

                accuracy:
                  finalAccuracy,

                totalRounds:
                  1,

                puzzleId:
                  currentPuzzle.id,

                puzzleTheme:
                  currentPuzzle.theme,

                puzzleRating:
                  currentPuzzle.rating,

                completedAt:
                  serverTimestamp(),

              }
            );

          }

        } catch (error) {

          console.error(
            "Error saving Chess Puzzle result:",
            error
          );

        } finally {

          setSaving(
            false
          );

        }


        /* =================================================
           SMARAN AI
        ================================================= */

        setAiLoading(
          true
        );


        try {

          const analysis =
            await analyzeGame({

              gameType:
                "Chess Puzzle",

              score:
                finalScore,

              correctAnswers:
                finalCorrect,

              wrongAnswers:
                finalWrong,

              accuracy:
                finalAccuracy,

              totalRounds:
                1,

              puzzleTheme:
                currentPuzzle.theme,

              puzzleRating:
                currentPuzzle.rating,

            });


          setAiAnalysis(
            typeof analysis ===
              "string"
              ? analysis
              : String(
                  analysis
                )
          );

        } catch (error) {

          console.error(
            "AI analysis failed:",
            error
          );


          setAiAnalysis(
            "Smaran AI could not generate an analysis right now."
          );

        } finally {

          setAiLoading(
            false
          );

        }

      },
      []
    );


  /* =======================================================
     HANDLE SQUARE CLICK
  ======================================================= */

  const handleSquareClick =
    async (
      square
    ) => {

      if (
        !game ||
        !puzzle ||
        phase !==
          "playing" ||
        loadingPuzzle ||
        saving
      ) {
        return;
      }


      const piece =
        game.get(
          square
        );


      /* ===================================================
         SELECT PIECE
      =================================================== */

      if (
        !selectedSquare
      ) {

        if (!piece) {
          return;
        }


        if (
          piece.color !==
          game.turn()
        ) {

          setMessage(
            `It is ${
              game.turn() === "w"
                ? "White"
                : "Black"
            }'s turn.`
          );


          window.setTimeout(
            () => {
              setMessage("");
            },
            1200
          );


          return;
        }


        setSelectedSquare(
          square
        );


        setMessage("");

        return;
      }


      /* ===================================================
         CLICK SAME SQUARE
      =================================================== */

      if (
        selectedSquare ===
        square
      ) {

        setSelectedSquare(
          null
        );

        return;
      }


      /* ===================================================
         TRY MOVE
      =================================================== */

      const testGame =
        new Chess(
          game.fen()
        );


      let move =
        null;


      try {

        move =
          testGame.move({

            from:
              selectedSquare,

            to:
              square,

            promotion:
              "q",

          });

      } catch {

        move = null;

      }


      /* ===================================================
         ILLEGAL MOVE

         IMPORTANT:

         We DO NOT finish the puzzle.

         The player remains on the same board.
      =================================================== */

      if (!move) {

        setMessage(
          "That's not a legal chess move."
        );


        setSelectedSquare(
          null
        );


        window.setTimeout(
          () => {
            setMessage("");
          },
          1200
        );


        return;
      }


      /* ===================================================
         CORRECT SOLUTION
      =================================================== */

      const correctMove =
        parseMove(
          puzzle.moves[0]
        );


      if (!correctMove) {

        setMessage(
          "This puzzle has an invalid solution."
        );

        setSelectedSquare(
          null
        );

        return;
      }


      const isCorrect =
        move.from ===
          correctMove.from &&
        move.to ===
          correctMove.to;


      /* ===================================================
         CORRECT
      =================================================== */

      if (isCorrect) {

        const newCorrect =
          correctTotal + 1;


        const newScore =
          score + 100;


        /*
         * Only now update the board.
         */

        setGame(
          testGame
        );


        setCorrectTotal(
          newCorrect
        );


        setScore(
          newScore
        );


        setSelectedSquare(
          null
        );


        setMessage(
          "Correct! Excellent move! +100 points 🎉"
        );


        await finishGame(
          newScore,
          newCorrect,
          wrongTotal,
          puzzle
        );


        return;
      }


      /* ===================================================
         WRONG MOVE

         The board DOES NOT change.

         We simply finish the puzzle.
      =================================================== */

      const newWrong =
        wrongTotal + 1;


      setWrongTotal(
        newWrong
      );


      setSelectedSquare(
        null
      );


      setMessage(
        "Not quite. That was not the best move."
      );


      await finishGame(
        score,
        correctTotal,
        newWrong,
        puzzle
      );

    };


  /* =======================================================
     PLAY NEXT PUZZLE
  ======================================================= */

  const playNextPuzzle =
    () => {

      setLoadingPuzzle(
        true
      );


      setPhase(
        "loading"
      );


      setMessage("");

      setSelectedSquare(
        null
      );

      setAiAnalysis("");

      setAiLoading(
        false
      );


      /*
       * Get the next puzzle.

       * Category sequence:

         Fork
         Lawnmower
         Back Rank
         Fork
         Lawnmower
         Back Rank
      */

      const next =
        getNextPuzzle();


      /*
       * Reset puzzle-specific result values.
       */

      setScore(
        0
      );

      setCorrectTotal(
        0
      );

      setWrongTotal(
        0
      );


      /*
       * Put the NEW game directly into state.
       */

      setPuzzle(
        next.puzzle
      );


      setGame(
        next.game
      );


      setLoadingPuzzle(
        false
      );


      setPhase(
        "playing"
      );

    };


  /* =======================================================
     PLAYER COLOR
  ======================================================= */

  const playerColor =
    game
      ? game.turn()
      : "w";


  /* =======================================================
     LOADING
  ======================================================= */

  if (
    phase ===
    "loading"
  ) {

    return (

      <div className="chess-game">

        <div className="chess-container">

          <h1>
            ♟️ Chess Puzzle
          </h1>


          <div className="chess-loading">

            <div className="chess-spinner" />


            <p>
              Loading your next puzzle...
            </p>

          </div>

        </div>

      </div>

    );

  }


  /* =======================================================
     RESULT
  ======================================================= */

  if (
    phase ===
    "result"
  ) {

    const totalAnswered =
      correctTotal +
      wrongTotal;


    const finalAccuracy =
      totalAnswered === 0
        ? 0
        : Math.round(
            (
              correctTotal /
              totalAnswered
            ) *
            100
          );


    return (

      <div className="chess-game">

        <div className="chess-container result-container">


          <div className="chess-result-icon">
            ♟️
          </div>


          <h1>
            Puzzle Complete!
          </h1>


          <p className="chess-final-score">

            Accuracy:
            {" "}
            {finalAccuracy}%

          </p>


          <p>
            Score:
            {" "}
            {score}
          </p>


          <p>
            Correct Answers:
            {" "}
            {correctTotal}
          </p>


          <p>
            Wrong Answers:
            {" "}
            {wrongTotal}
          </p>


          {puzzle && (

            <>

              <p>

                Puzzle Type:
                {" "}

                <strong>
                  {puzzle.theme}
                </strong>

              </p>


              <p>

                Difficulty:
                {" "}

                <strong>
                  {getDifficulty(
                    puzzle.rating
                  )}
                </strong>

              </p>


              <p>

                Rating:
                {" "}

                {puzzle.rating}

              </p>

            </>

          )}


          {/* =============================================
              SMARAN AI
          ============================================= */}

          <div className="chess-ai">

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

                {aiAnalysis ? (

                  aiAnalysis
                    .split("\n")
                    .map(
                      (
                        line,
                        index
                      ) => (

                        <p
                          key={
                            `${line}-${index}`
                          }
                        >
                          {line}
                        </p>

                      )
                    )

                ) : (

                  <p>
                    No AI analysis available.
                  </p>

                )}

              </div>

            )}

          </div>


          {/* =============================================
              NEXT PUZZLE
          ============================================= */}

          <button
            type="button"
            className="chess-submit"
            onClick={
              playNextPuzzle
            }
            disabled={
              saving
            }
          >
            {saving
              ? "Saving..."
              : "Next Puzzle"}
          </button>


          {/* =============================================
              BACK
          ============================================= */}

          <button
            type="button"
            className="chess-back"
            onClick={() =>
              navigate(
                "/elder/reasoning-games"
              )
            }
          >
            Back to Reasoning Games
          </button>

        </div>

      </div>

    );

  }


  /* =======================================================
     SAFETY
  ======================================================= */

  if (
    !game ||
    !puzzle
  ) {

    return null;

  }


  /* =======================================================
     BOARD

     ALWAYS 8 × 8.

     The board is generated directly from chess.js.

     No API puzzle data.
     No dynamic board dimensions.
========================================================= */

  const board =
    game.board();


  /* =======================================================
     MAIN GAME
  ======================================================= */

  return (

    <div className="chess-game">

      <div className="chess-container">


        {/* ===============================================
            BACK
        =============================================== */}

        <button
          type="button"
          className="chess-back"
          onClick={() =>
            navigate(
              "/elder/reasoning-games"
            )
          }
        >
          ← Back to Reasoning Games
        </button>


        {/* ===============================================
            TITLE
        =============================================== */}

        <h1>
          ♟️ Chess Puzzle
        </h1>


        {/* ===============================================
            INSTRUCTION
        =============================================== */}

        <p className="chess-instruction">

          Find the best move for{" "}

          <strong>

            {playerColor === "w"
              ? "White"
              : "Black"}

          </strong>

        </p>


        {/* ===============================================
            DIFFICULTY
        =============================================== */}

        <p className="chess-difficulty">

          Difficulty:
          {" "}

          <strong>
            {getDifficulty(
              puzzle.rating
            )}
          </strong>


          {" | Rating: "}


          {puzzle.rating}

        </p>


        {/* ===============================================
            THEME
        =============================================== */}

        <p className="chess-difficulty">

          Theme:
          {" "}

          <strong>
            {puzzle.theme}
          </strong>

        </p>


        {/* =================================================
            CHESS BOARD

            Exactly ONE board container.

            8 rows × 8 squares.
        ================================================= */}

        <div
          className="chess-board"
          role="grid"
          aria-label="Chess puzzle board"
        >

          {board.map(
            (
              row,
              rowIndex
            ) =>

              row.map(
                (
                  square,
                  colIndex
                ) => {

                  const file =
                    String.fromCharCode(
                      97 +
                      colIndex
                    );


                  const rank =
                    8 -
                    rowIndex;


                  const squareName =
                    `${file}${rank}`;


                  const isLight =
                    (
                      rowIndex +
                      colIndex
                    ) %
                      2 ===
                    0;


                  const isSelected =
                    selectedSquare ===
                    squareName;


                  return (

                    <button
                      type="button"
                      key={
                        squareName
                      }
                      className={`
                        chess-square
                        ${
                          isLight
                            ? "light"
                            : "dark"
                        }
                        ${
                          isSelected
                            ? "selected"
                            : ""
                        }
                      `}
                      onClick={() =>
                        handleSquareClick(
                          squareName
                        )
                      }
                      role="gridcell"
                      aria-label={
                        `Chess square ${squareName}`
                      }
                    >

                      {square && (

                        <span
                          className={`
                            chess-piece
                            ${
                              square.color ===
                              "w"
                                ? "white-piece"
                                : "black-piece"
                            }
                          `}
                        >

                          {
                            PIECES[
                              square.color
                            ][
                              square.type
                            ]
                          }

                        </span>

                      )}

                    </button>

                  );

                }

              )

          )}

        </div>


        {/* ===============================================
            HELP
        =============================================== */}

        <p className="chess-help">

          It is{" "}

          <strong>

            {playerColor === "w"
              ? "White"
              : "Black"}

          </strong>

          's turn.

          {" Select a piece and move it to the correct square."}

        </p>


        {/* ===============================================
            MESSAGE
        =============================================== */}

        {message && (

          <p className="chess-message">

            {message}

          </p>

        )}

      </div>

    </div>

  );

}


export default ChessPuzzleGame;
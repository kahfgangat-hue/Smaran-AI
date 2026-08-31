import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

// =========================
// Authentication
// =========================

import RoleSelection from "./pages/auth/RoleSelection";
import ElderLogin from "./pages/auth/ElderLogin";
import ElderRegister from "./pages/auth/ElderRegister";
import CaregiverLogin from "./pages/auth/CaregiverLogin";
import CaregiverRegister from "./pages/auth/CaregiverRegister";

// =========================
// Dashboards
// =========================

import ElderDashboard from "./pages/elderly/ElderDashboard";
import CaregiverDashboard from "./pages/caregiver/CaregiverDashboard";

// =========================
// Profile
// =========================

import ElderProfile from "./pages/profile/ElderProfile";

// =========================
// Progress
// =========================

import Progress from "./pages/progress/Progress";

// =========================
// Memory Games
// =========================

import MemoryGame from "./pages/games/MemoryGame";
import ObjectRecallGame from "./pages/games/ObjectRecallGame";
import SequenceMemoryGame from "./pages/games/SequenceMemoryGame";

// =========================
// Brain Games
// =========================

import BrainGames from "./pages/games/BrainGames";
import PatternMatchGame from "./pages/games/PatternMatchGame";
import OddOneOutGame from "./pages/games/OddOneOutGame";

// =========================
// Learning Games
// =========================

import LearningGames from "./pages/games/LearningGames";
import NumberGame from "./pages/games/NumberGame";
import WordGame from "./pages/games/WordGame";

// =========================
// Reasoning Games
// =========================

import ReasoningGames from "./pages/games/ReasoningGames";

// =========================
// Chess Puzzle
// =========================

import ChessPuzzleGame from "./pages/games/ChessPuzzleGame";


function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* =========================
            HOME
        ========================= */}

        <Route
          path="/"
          element={<RoleSelection />}
        />


        {/* =========================
            ELDER AUTH
        ========================= */}

        <Route
          path="/elder/login"
          element={<ElderLogin />}
        />

        <Route
          path="/elder/register"
          element={<ElderRegister />}
        />


        {/* =========================
            ELDER DASHBOARD
        ========================= */}

        <Route
          path="/elder/dashboard"
          element={<ElderDashboard />}
        />


        {/* =========================
            ELDER PROFILE
        ========================= */}

        <Route
          path="/elder/profile"
          element={<ElderProfile />}
        />


        {/* =========================
            ELDER PROGRESS
        ========================= */}

        <Route
          path="/elder/progress"
          element={<Progress />}
        />


        {/* =========================
            MEMORY GAMES
        ========================= */}

        <Route
          path="/elder/memory-game"
          element={<MemoryGame />}
        />

        <Route
          path="/elder/games/object-recall"
          element={<ObjectRecallGame />}
        />

        {/* IMPORTANT:
            This route matches the URL used
            by the Sequence Memory button.
        */}

        <Route
          path="/elder/games/sequence-recall"
          element={<SequenceMemoryGame />}
        />


        {/* =========================
            BRAIN GAMES
        ========================= */}

        <Route
          path="/elder/brain-games"
          element={<BrainGames />}
        />

        <Route
          path="/elder/brain-games/pattern-match"
          element={<PatternMatchGame />}
        />

        <Route
          path="/elder/brain-games/odd-one-out"
          element={<OddOneOutGame />}
        />


        {/* =========================
            LEARNING GAMES
        ========================= */}

        <Route
          path="/elder/learning-games"
          element={<LearningGames />}
        />

        <Route
          path="/elder/learning-games/number-game"
          element={<NumberGame />}
        />

        <Route
          path="/elder/learning-games/word-game"
          element={<WordGame />}
        />


        {/* =========================
            REASONING GAMES
        ========================= */}

        <Route
          path="/elder/reasoning-games"
          element={<ReasoningGames />}
        />

        <Route
          path="/elder/reasoning-games/chess-puzzle"
          element={<ChessPuzzleGame />}
        />


        {/* =========================
            CAREGIVER AUTH
        ========================= */}

        <Route
          path="/caregiver/login"
          element={<CaregiverLogin />}
        />

        <Route
          path="/caregiver/register"
          element={<CaregiverRegister />}
        />


        {/* =========================
            CAREGIVER DASHBOARD
        ========================= */}

        <Route
          path="/caregiver/dashboard"
          element={<CaregiverDashboard />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
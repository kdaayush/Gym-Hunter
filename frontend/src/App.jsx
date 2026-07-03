import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GameProvider } from './context/GameContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Login from './pages/Login';
import Register from './pages/Register';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import QuestBoard from './pages/QuestBoard';
import WorkoutHub from './pages/WorkoutHub';
import NutritionCenter from './pages/NutritionCenter';
import Evolution from './pages/Evolution';
import ProgressCenter from './pages/ProgressCenter';
import DungeonHall from './pages/DungeonHall';
import HunterExamCenter from './pages/HunterExamCenter';
import SkillTree from './pages/SkillTree';
import GuildHall from './pages/GuildHall';
import BattlePassPage from './pages/BattlePassPage';
import RecoveryHub from './pages/RecoveryHub';
import CoachPanel from './pages/CoachPanel';
import ForecastCenter from './pages/ForecastCenter';
import AchievementVault from './pages/AchievementVault';
import ProfileSettings from './pages/ProfileSettings';

const queryClient = new QueryClient();

// Route guard checking login states and profiles
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0E14] flex items-center justify-center text-hunter-primary font-display font-bold text-lg animate-pulse">
        CALIBRATING SYSTEM DATA...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to onboarding if profile hasn't been completed yet
  if (!user.hasProfile && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public auth paths */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Protected game dashboard paths */}
      <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/quests" element={<PrivateRoute><QuestBoard /></PrivateRoute>} />
      <Route path="/workouts" element={<PrivateRoute><WorkoutHub /></PrivateRoute>} />
      <Route path="/nutrition" element={<PrivateRoute><NutritionCenter /></PrivateRoute>} />
      <Route path="/evolution" element={<PrivateRoute><Evolution /></PrivateRoute>} />
      <Route path="/progress" element={<PrivateRoute><ProgressCenter /></PrivateRoute>} />
      <Route path="/dungeons" element={<PrivateRoute><DungeonHall /></PrivateRoute>} />
      <Route path="/exams" element={<PrivateRoute><HunterExamCenter /></PrivateRoute>} />
      <Route path="/skills" element={<PrivateRoute><SkillTree /></PrivateRoute>} />
      <Route path="/guilds" element={<PrivateRoute><GuildHall /></PrivateRoute>} />
      <Route path="/battlepass" element={<PrivateRoute><BattlePassPage /></PrivateRoute>} />
      <Route path="/recovery" element={<PrivateRoute><RecoveryHub /></PrivateRoute>} />
      <Route path="/coach" element={<PrivateRoute><CoachPanel /></PrivateRoute>} />
      <Route path="/forecast" element={<PrivateRoute><ForecastCenter /></PrivateRoute>} />
      <Route path="/achievements" element={<PrivateRoute><AchievementVault /></PrivateRoute>} />
      <Route path="/settings" element={<PrivateRoute><ProfileSettings /></PrivateRoute>} />

      {/* Fallback to dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <GameProvider>
            <AppRoutes />
          </GameProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;

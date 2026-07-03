import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Trophy, 
  Flame, 
  Activity, 
  Apple, 
  LineChart, 
  LogOut, 
  ShieldAlert,
  Compass,
  Swords,
  Award,
  Zap,
  Users,
  Calendar,
  ShieldCheck
} from 'lucide-react';

const Sidebar = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const links = [
    { name: 'Dashboard', path: '/', icon: Activity },
    { name: 'Quest Board', path: '/quests', icon: Compass },
    { name: 'Workout Hub', path: '/workouts', icon: Flame },
    { name: 'Dungeon Hall', path: '/dungeons', icon: Swords },
    { name: 'Hunter Exams', path: '/exams', icon: Award },
    { name: 'Skill Tree', path: '/skills', icon: Zap },
    { name: 'Guild Hall', path: '/guilds', icon: Users },
    { name: 'Battle Pass', path: '/battlepass', icon: Calendar },
    { name: 'Recovery Hub', path: '/recovery', icon: ShieldCheck },
    { name: 'AI Gym Coach', path: '/coach', icon: Activity },
    { name: 'Forecast Center', path: '/forecast', icon: LineChart },
    { name: 'Achievements', path: '/achievements', icon: Trophy },
    { name: 'Registry Settings', path: '/settings', icon: Activity },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-72 hidden md:flex flex-col h-screen fixed left-0 top-0 border-r border-hunter-border bg-hunter-bg/95 z-20">
      {/* Brand logo */}
      <div className="h-20 flex items-center px-8 border-b border-hunter-border">
        <span className="font-display text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
          GYM HUNTER
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `
                flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-gradient-to-r from-hunter-primary/20 to-hunter-secondary/10 border-l-4 border-hunter-primary text-white shadow-glow-blue' 
                  : 'text-hunter-light hover:text-white hover:bg-white/5'
                }
              `}
            >
              <Icon size={20} className="shrink-0" />
              <span className="font-display tracking-wide">{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User profile & Logout */}
      <div className="p-4 border-t border-hunter-border bg-hunter-dark/50">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-hunter-primary to-hunter-secondary flex items-center justify-center font-bold text-white shadow-glow-blue uppercase">
            {user?.username?.substring(0, 2) || 'HU'}
          </div>
          <div>
            <p className="font-semibold text-sm truncate max-w-[150px]">{user?.username}</p>
            <p className="text-xs text-hunter-light truncate max-w-[150px]">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-400 hover:text-white hover:bg-red-500/20 transition-all font-display font-semibold"
        >
          <LogOut size={18} />
          <span>LOGOUT SYSTEM</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

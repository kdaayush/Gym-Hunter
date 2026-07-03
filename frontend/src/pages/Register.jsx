import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../layouts/AuthLayout';
import GlassCard from '../components/GlassCard';
import { ShieldCheck, Mail, Lock, User, PlusCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !email || !password) {
      return toast.error("Please fill all required inputs.");
    }
    setLoading(true);
    try {
      await register(username, email, password);
      toast.success("Awakened Successfully. System Booting.");
      navigate('/onboarding');
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed. Email or Username taken.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <GlassCard className="border-hunter-secondary/20 shadow-[0_0_40px_rgba(168,85,247,0.15)] p-8">
        {/* Registration Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-hunter-secondary to-hunter-accent flex items-center justify-center shadow-glow-purple mb-4">
            <ShieldCheck size={36} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-widest text-white text-center">
            REGISTER ENTITY
          </h1>
          <p className="text-xs text-hunter-light mt-1 font-display tracking-widest">
            AWAKEN YOUR PHYSICAL SYSTEM RECORD
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username Input */}
          <div className="space-y-1">
            <label className="text-xs font-display tracking-wider text-hunter-light uppercase">Hunter Alias</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-hunter-light">
                <User size={18} />
              </span>
              <input
                type="text"
                required
                className="w-full bg-hunter-bg/60 border border-hunter-border hover:border-hunter-secondary/40 focus:border-hunter-secondary/80 focus:shadow-glow-purple outline-none transition-all pl-11 pr-4 py-3 rounded-xl font-sans text-sm text-white"
                placeholder="SoloLeveler42"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          {/* Email Input */}
          <div className="space-y-1">
            <label className="text-xs font-display tracking-wider text-hunter-light uppercase">Email Anchor</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-hunter-light">
                <Mail size={18} />
              </span>
              <input
                type="email"
                required
                className="w-full bg-hunter-bg/60 border border-hunter-border hover:border-hunter-secondary/40 focus:border-hunter-secondary/80 focus:shadow-glow-purple outline-none transition-all pl-11 pr-4 py-3 rounded-xl font-sans text-sm text-white"
                placeholder="awaken@hunter.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1">
            <label className="text-xs font-display tracking-wider text-hunter-light uppercase">Secure Cipher</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-hunter-light">
                <Lock size={18} />
              </span>
              <input
                type="password"
                required
                className="w-full bg-hunter-bg/60 border border-hunter-border hover:border-hunter-secondary/40 focus:border-hunter-secondary/80 focus:shadow-glow-purple outline-none transition-all pl-11 pr-4 py-3 rounded-xl font-sans text-sm text-white"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 py-3.5 bg-gradient-to-r from-hunter-secondary to-hunter-accent hover:brightness-110 active:scale-95 transition-all text-white font-display font-bold tracking-widest text-sm rounded-xl flex items-center justify-center gap-2.5 shadow-glow-purple"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                <PlusCircle size={18} />
                <span>BEGIN REGISTRATION</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-hunter-light">
          Already verified?{' '}
          <Link to="/login" className="text-hunter-secondary hover:underline font-semibold font-display tracking-wider">
            LOG IN ACCESS
          </Link>
        </p>
      </GlassCard>
    </AuthLayout>
  );
};

export default Register;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../layouts/AuthLayout';
import GlassCard from '../components/GlassCard';
import { ShieldCheck, Mail, Lock, LogIn, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return toast.error("Please fill all required inputs.");
    }
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success("SYSTEM ACCESS GRANTED");
      if (user.hasProfile) {
        navigate('/');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Authentication credentials failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <GlassCard className="border-hunter-primary/20 shadow-[0_0_40px_rgba(0,212,255,0.15)] p-8">
        {/* Emblem badge */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-hunter-primary to-hunter-secondary flex items-center justify-center shadow-glow-blue mb-4">
            <ShieldCheck size={36} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-widest text-white text-center">
            SYSTEM AUTH
          </h1>
          <p className="text-xs text-hunter-light mt-1 font-display tracking-widest">
            LOG IN TO SYNC YOUR PHYSICAL PROGRESSION
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email input field */}
          <div className="space-y-1">
            <label className="text-xs font-display tracking-wider text-hunter-light uppercase">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-hunter-light">
                <Mail size={18} />
              </span>
              <input
                type="email"
                required
                className="w-full bg-hunter-bg/60 border border-hunter-border hover:border-hunter-primary/40 focus:border-hunter-primary/80 focus:shadow-glow-blue outline-none transition-all pl-11 pr-4 py-3 rounded-xl font-sans text-sm text-white"
                placeholder="hunter@system.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1">
            <label className="text-xs font-display tracking-wider text-hunter-light uppercase">Decryption Cipher</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-hunter-light">
                <Lock size={18} />
              </span>
              <input
                type="password"
                required
                className="w-full bg-hunter-bg/60 border border-hunter-border hover:border-hunter-primary/40 focus:border-hunter-primary/80 focus:shadow-glow-blue outline-none transition-all pl-11 pr-4 py-3 rounded-xl font-sans text-sm text-white"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Login button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 py-3.5 bg-gradient-to-r from-hunter-primary to-hunter-secondary hover:brightness-110 active:scale-95 transition-all text-white font-display font-bold tracking-widest text-sm rounded-xl flex items-center justify-center gap-2.5 shadow-glow-blue"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                <LogIn size={18} />
                <span>INITIATE LINK</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-hunter-light">
          New Awakened Entity?{' '}
          <Link to="/register" className="text-hunter-primary hover:underline font-semibold font-display tracking-wider">
            REGISTER PROTOCOL
          </Link>
        </p>
      </GlassCard>
    </AuthLayout>
  );
};

export default Login;

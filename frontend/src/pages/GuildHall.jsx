import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Users, Shield, Award, Plus, UserPlus, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

const GuildHall = () => {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data: myGuild, isLoading: myGuildLoading } = useQuery({
    queryKey: ['myGuild'],
    queryFn: async () => {
      const response = await api.get('/guilds/my');
      return response.status === 204 ? null : response.data;
    }
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['guildLeaderboard'],
    queryFn: async () => {
      const response = await api.get('/guilds/leaderboard');
      return response.data;
    }
  });

  const createGuildMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await api.post('/guilds', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myGuild'] });
      queryClient.invalidateQueries({ queryKey: ['guildLeaderboard'] });
      setShowCreate(false);
      toast.success("Guild formed successfully!");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to create guild");
    }
  });

  const joinGuildMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.post(`/guilds/${id}/join`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myGuild'] });
      queryClient.invalidateQueries({ queryKey: ['guildLeaderboard'] });
      toast.success("Joined guild!");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to join guild");
    }
  });

  const leaveGuildMutation = useMutation({
    mutationFn: async () => {
      await api.post('/guilds/leave');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myGuild'] });
      queryClient.invalidateQueries({ queryKey: ['guildLeaderboard'] });
      toast.success("Left the guild");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to leave guild");
    }
  });

  const handleCreate = (e) => {
    e.preventDefault();
    createGuildMutation.mutate({ name, description, emblem: 'shield' });
  };

  if (myGuildLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          LOADING GUILD ARCHIVES...
        </div>
      </GameLayout>
    );
  }

  return (
    <GameLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
            GUILD HALL
          </h1>
          <p className="text-sm text-hunter-light mt-1">
            Join forces with other Hunters, pool XP, and dominate seasonal guild leaderboards.
          </p>
        </div>

        {myGuild ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <GlassCard className="p-6 border border-hunter-primary/20 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-hunter-primary/10 border border-hunter-primary/30 flex items-center justify-center text-3xl">
                      🛡️
                    </div>
                    <div>
                      <h2 className="text-2xl font-display font-black text-white">{myGuild.name}</h2>
                      <p className="text-xs text-hunter-light">{myGuild.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => leaveGuildMutation.mutate()}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-all flex items-center gap-2 font-display font-bold text-xs"
                  >
                    <LogOut size={16} />
                    <span>LEAVE GUILD</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/5 text-center">
                  <div>
                    <span className="text-[10px] text-hunter-light font-display">GUILD LEVEL</span>
                    <p className="text-xl font-display font-bold text-hunter-primary">{myGuild.level}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-hunter-light font-display">TOTAL XP POOL</span>
                    <p className="text-xl font-display font-bold text-hunter-secondary">{myGuild.totalXp}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-hunter-light font-display">MEMBERS</span>
                    <p className="text-xl font-display font-bold text-white">{myGuild.memberCount} / {myGuild.maxMembers}</p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6 space-y-4">
                <h3 className="text-lg font-display font-bold text-white border-b border-white/5 pb-2">GUILD MEMBERS</h3>
                <div className="space-y-3">
                  {myGuild.members?.map((m) => (
                    <div key={m.userId} className="flex justify-between items-center p-3 bg-white/5 border border-white/5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-hunter-primary/10 flex items-center justify-center font-bold text-xs text-hunter-primary">
                          {m.username.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{m.username}</p>
                          <span className="text-[10px] text-hunter-light uppercase">{m.role}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-hunter-primary font-display font-semibold">LVL {m.level}</span>
                        <p className="text-[10px] text-hunter-light">Contributed: {m.contributedXp} XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            <div className="space-y-6">
              <GlassCard className="p-6 space-y-4">
                <h3 className="text-lg font-display font-bold text-white border-b border-white/5 pb-2">GLOBAL LEADERBOARD</h3>
                <div className="space-y-3">
                  {leaderboard?.map((guild, idx) => (
                    <div key={guild.id} className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className={`font-display font-black text-sm w-4 ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-slate-400' : idx === 2 ? 'text-amber-600' : 'text-hunter-light'}`}>
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">{guild.name}</p>
                          <p className="text-[10px] text-hunter-light">{guild.memberCount} members</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-hunter-primary font-display font-bold">LVL {guild.level}</span>
                        <p className="text-[10px] text-hunter-light">{guild.totalXp} XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-8">
            {!showCreate ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <GlassCard className="p-8 border border-hunter-primary/20 flex flex-col justify-between items-center text-center space-y-6">
                  <div className="w-16 h-16 rounded-2xl bg-hunter-primary/10 border border-hunter-primary/30 flex items-center justify-center text-3xl">
                    ⚔️
                  </div>
                  <div>
                    <h3 className="text-xl font-display font-black text-white">FORM A NEW GUILD</h3>
                    <p className="text-xs text-hunter-light mt-2 max-w-xs leading-relaxed">
                      Become a Guild Master. Recruit warriors, define requirements, and lead them to glory.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowCreate(true)}
                    className="px-6 py-2.5 bg-hunter-primary text-black font-display font-bold text-xs rounded-xl hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] transition-all flex items-center gap-2"
                  >
                    <Plus size={14} />
                    <span>ESTABLISH GUILD</span>
                  </button>
                </GlassCard>

                <GlassCard className="p-8 border border-white/5 flex flex-col justify-between items-center text-center space-y-6">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl">
                    🤝
                  </div>
                  <div>
                    <h3 className="text-xl font-display font-black text-white">JOIN EXISTING GUILD</h3>
                    <p className="text-xs text-hunter-light mt-2 max-w-xs leading-relaxed">
                      Fight alongside established guilds. Support team campaigns and claim multipliers.
                    </p>
                  </div>
                  <div className="w-full space-y-3 pt-2">
                    {leaderboard && leaderboard.length > 0 ? (
                      leaderboard.slice(0, 3).map((guild) => (
                        <div key={guild.id} className="flex justify-between items-center p-2.5 bg-white/5 rounded-lg border border-white/5">
                          <div className="text-left">
                            <p className="text-xs font-bold text-white">{guild.name}</p>
                            <span className="text-[9px] text-hunter-light">LVL {guild.level} • {guild.memberCount} members</span>
                          </div>
                          <button
                            onClick={() => joinGuildMutation.mutate(guild.id)}
                            className="px-3 py-1 bg-hunter-primary/20 border border-hunter-primary/30 text-hunter-primary font-display font-bold text-[10px] rounded hover:bg-hunter-primary hover:text-black transition-all"
                          >
                            JOIN
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-hunter-light">No guilds active. Be the first to form one!</p>
                    )}
                  </div>
                </GlassCard>
              </div>
            ) : (
              <GlassCard className="max-w-lg mx-auto p-6 space-y-6 border border-hunter-primary/20">
                <h3 className="text-xl font-display font-black text-white">GUILD CONTRACT DEED</h3>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="block text-xs text-hunter-light font-display uppercase mb-1">GUILD NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SRM Hunters"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-hunter-primary transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-hunter-light font-display uppercase mb-1">CREED / DESCRIPTION</label>
                    <textarea
                      required
                      placeholder="Define your guild rules or motto..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-hunter-primary transition-all h-24 resize-none"
                    />
                  </div>
                  <div className="flex gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreate(false)}
                      className="flex-1 py-2.5 bg-white/5 border border-white/5 text-hunter-light font-display font-bold text-xs rounded-xl hover:bg-white/10 transition-all"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      disabled={createGuildMutation.isPending}
                      className="flex-1 py-2.5 bg-hunter-primary text-black font-display font-bold text-xs rounded-xl hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] transition-all"
                    >
                      FORM CONTRACT
                    </button>
                  </div>
                </form>
              </GlassCard>
            )}
          </div>
        )}
      </div>
    </GameLayout>
  );
};

export default GuildHall;

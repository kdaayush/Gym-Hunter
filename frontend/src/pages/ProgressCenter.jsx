import React, { useState } from 'react';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  LineElement, 
  PointElement, 
  LinearScale, 
  CategoryScale, 
  Chart as ChartJS, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Camera, PlusCircle, Calendar, LineChart, Loader2, Award } from 'lucide-react';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const ProgressCenter = () => {
  const queryClient = useQueryClient();
  const [weight, setWeight] = useState(70);
  const [bodyFat, setBodyFat] = useState(18);
  const [notes, setNotes] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Fetch progress history
  const { data: history, isLoading } = useQuery({
    queryKey: ['progressHistory'],
    queryFn: async () => {
      const response = await api.get('/progress/history');
      return response.data;
    },
    refetchOnWindowFocus: false,
  });

  // Log progress mutation
  const logProgressMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await api.post('/progress/log', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Progress metrics synchronized!");
      setShowForm(false);
      setNotes('');
      setPhotoFile(null);
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      queryClient.invalidateQueries({ queryKey: ['progressHistory'] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    if (weight) formData.append('weight', weight);
    if (bodyFat) formData.append('bodyFatPercentage', bodyFat);
    if (notes) formData.append('notes', notes);
    if (photoFile) formData.append('photo', photoFile);

    logProgressMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <GameLayout>
        <div className="h-96 bg-white/5 animate-pulse rounded-2xl" />
      </GameLayout>
    );
  }

  // Prep chart data (reverse history to show chronological order)
  const chartHistory = history ? [...history].reverse() : [];
  const chartLabels = chartHistory.map((h) => h.entryDate);
  const weightData = chartHistory.map((h) => h.weight);
  const bfData = chartHistory.map((h) => h.bodyFatPercentage);

  const weightChartConfig = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Body Weight (kg)',
        data: weightData,
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0, 212, 255, 0.1)',
        tension: 0.3,
        pointBackgroundColor: '#00d4ff',
        fill: true,
      }
    ]
  };

  const bfChartConfig = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Body Fat (%)',
        data: bfData,
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        tension: 0.3,
        pointBackgroundColor: '#a855f7',
        fill: true,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    scales: {
      x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
    },
    plugins: {
      legend: { labels: { color: '#e2e8f0', font: { family: 'Outfit' } } }
    }
  };

  return (
    <GameLayout>
      <div className="space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-black tracking-wider text-white">PROGRESS CENTER</h1>
            <p className="text-sm text-hunter-light mt-1">Log weights, track metrics history over time, and browse progress captures.</p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-hunter-primary to-hunter-secondary text-white font-display font-bold text-xs rounded-xl shadow-glow-blue hover:brightness-110 active:scale-95 transition-all shrink-0"
          >
            <PlusCircle size={16} />
            RECORD STAT CHECK-IN
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-[#07090E]/80 backdrop-blur-sm" onClick={() => setShowForm(false)} />
            
            <GlassCard className="w-full max-w-md border border-hunter-primary/20 p-6 z-10 relative">
              <h3 className="font-display text-xl font-bold tracking-wider text-white mb-4">RECORD BODY METRIC</h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-hunter-light uppercase">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-hunter-light uppercase">Body Fat (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                      value={bodyFat}
                      onChange={(e) => setBodyFat(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Progress Photo Capture</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files[0])}
                    className="w-full text-xs text-hunter-light file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:bg-white/5 file:text-white file:text-xs file:font-semibold hover:file:bg-white/10"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Notes / Observations</label>
                  <textarea
                    rows="3"
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary resize-none"
                    placeholder="Physical adaptation details..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 py-2.5 bg-white/5 text-white font-display font-bold text-xs rounded-xl hover:bg-white/10"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={logProgressMutation.isPending}
                    className="flex-1 py-2.5 bg-hunter-primary text-black font-display font-bold text-xs rounded-xl hover:brightness-110 shadow-glow-blue flex items-center justify-center gap-1.5"
                  >
                    {logProgressMutation.isPending ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <span>SAVE LOG</span>
                    )}
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        )}

        {/* Charts Section */}
        {chartHistory.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <GlassCard className="p-6">
              <h3 className="font-display text-lg font-bold text-white border-b border-white/5 pb-3 mb-4">
                WEIGHT METRICS GRAPH
              </h3>
              <Line data={weightChartConfig} options={chartOptions} />
            </GlassCard>
            <GlassCard className="p-6">
              <h3 className="font-display text-lg font-bold text-white border-b border-white/5 pb-3 mb-4">
                BODY FAT ANALYSIS
              </h3>
              <Line data={bfChartConfig} options={chartOptions} />
            </GlassCard>
          </div>
        ) : (
          <GlassCard className="text-center py-16 text-hunter-light">
            <LineChart size={40} className="mx-auto text-hunter-light/50 mb-3" />
            <p className="text-sm">No checks logged yet. Record a new body check-in to begin metrics graphing.</p>
          </GlassCard>
        )}

        {/* History table list */}
        <GlassCard className="space-y-4">
          <h3 className="font-display text-lg font-bold tracking-wider text-white border-b border-white/5 pb-3">
            CHECK-IN HISTORY LOGS
          </h3>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/5 font-display text-hunter-light font-bold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Weight</th>
                  <th className="py-3 px-4">Body Fat %</th>
                  <th className="py-3 px-4">Visual Snapshot</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-hunter-light">
                {history && history.length > 0 ? (
                  history.map((h) => (
                    <tr key={h.id} className="hover:bg-white/[0.02]">
                      <td className="py-4 px-4 font-display font-semibold">{h.entryDate}</td>
                      <td className="py-4 px-4 font-display font-semibold text-white">{h.weight} kg</td>
                      <td className="py-4 px-4 font-display font-semibold text-white">{h.bodyFatPercentage}%</td>
                      <td className="py-4 px-4">
                        {h.photoUrl ? (
                          <a 
                            href={`${import.meta.env.VITE_BACKEND_URL || ''}${h.photoUrl}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-hunter-primary hover:underline font-semibold"
                          >
                            View Capture
                          </a>
                        ) : (
                          <span>N/A</span>
                        )}
                      </td>
                      <td className="py-4 px-4 italic truncate max-w-[200px]">{h.notes || 'No remarks'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-sm text-hunter-light">No records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

      </div>
    </GameLayout>
  );
};

export default ProgressCenter;

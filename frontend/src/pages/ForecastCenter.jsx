import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { TrendingUp, Calendar, Zap } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ForecastCenter = () => {
  const { data: fc, isLoading } = useQuery({
    queryKey: ['forecast'],
    queryFn: async () => {
      const response = await api.get('/forecast');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          PROTRACTING FUTURE PROGRESSION TRAJECTORIES...
        </div>
      </GameLayout>
    );
  }

  // Weight Trend Configuration
  const weightLabels = fc?.weightForecast?.map(p => p.date) || [];
  const weightData = {
    labels: weightLabels,
    datasets: [
      {
        label: 'Projected Weight (kg)',
        data: fc?.weightForecast?.map(p => p.value) || [],
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0, 212, 255, 0.1)',
        tension: 0.2,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    scales: {
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
      x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
    },
    plugins: { legend: { display: false } }
  };

  return (
    <GameLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
            PROGRESS FORECASTING
          </h1>
          <p className="text-sm text-hunter-light mt-1">
            Machine learning projections predicting your body composition targets and estimated rank promotion window.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="p-6 border border-hunter-primary/20 space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="text-hunter-primary" size={24} />
              <div>
                <span className="text-[10px] font-display text-hunter-light uppercase">ESTIMATED PROMOTION</span>
                <h4 className="text-lg font-display font-bold text-white mt-0.5">{fc?.estimatedRankPromotionDate}</h4>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6 border border-hunter-primary/20 space-y-4">
            <div className="flex items-center gap-3">
              <Zap className="text-hunter-accent" size={24} />
              <div>
                <span className="text-[10px] font-display text-hunter-light uppercase">LEVEL HORIZON</span>
                <h4 className="text-lg font-display font-bold text-white mt-0.5">{fc?.estimatedNextLevel}</h4>
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GlassCard className="p-6 space-y-4">
            <h3 className="text-lg font-display font-bold text-white border-b border-white/5 pb-2">WEIGHT PROJECTION MATRIX</h3>
            <div className="w-full">
              <Line data={weightData} options={chartOptions} />
            </div>
          </GlassCard>

          <GlassCard className="p-6 space-y-4">
            <h3 className="text-lg font-display font-bold text-white border-b border-white/5 pb-2">BODY FAT % MATRIX</h3>
            <div className="w-full">
              <Line 
                data={{
                  labels: fc?.bodyFatForecast?.map(p => p.date) || [],
                  datasets: [{
                    label: 'Projected Body Fat %',
                    data: fc?.bodyFatForecast?.map(p => p.value) || [],
                    borderColor: '#a855f7',
                    backgroundColor: 'rgba(168, 85, 247, 0.1)',
                    tension: 0.2,
                  }]
                }} 
                options={chartOptions} 
              />
            </div>
          </GlassCard>
        </div>
      </div>
    </GameLayout>
  );
};

export default ForecastCenter;

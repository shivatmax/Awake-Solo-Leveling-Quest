import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { PlayerStats } from '../../types';

interface StatRadarProps {
  stats: PlayerStats['attributes'];
}

export const StatRadar: React.FC<StatRadarProps> = ({ stats }) => {
  const data = Object.entries(stats).map(([key, value]) => ({
    subject: key,
    A: value,
    fullMark: 100, // Visual cap for graph scaling, though stats can go higher
  }));

  return (
    <div className="w-full h-64 relative">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#1e3a8a" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#60a5fa', fontSize: 10, fontFamily: 'Rajdhani' }} 
          />
          <Radar
            name="Stats"
            dataKey="A"
            stroke="#00a8ff"
            strokeWidth={2}
            fill="#00a8ff"
            fillOpacity={0.3}
          />
        </RadarChart>
      </ResponsiveContainer>
      
      {/* Central Hexagon Decoration (CSS) could go here */}
    </div>
  );
};

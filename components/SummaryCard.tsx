import React from 'react';

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  subtitle?: string;
  trend?: string;
  trendColor?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ 
  title, 
  value, 
  icon, 
  subtitle,
  trend,
  trendColor 
}) => {
  return (
    <div className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50 hover:border-neutral-700 transition-colors flex flex-col justify-between h-full">
      <div className="flex items-start justify-between mb-4">
        <span className="text-neutral-400 text-sm font-medium">{title}</span>
        <div className="p-2 bg-neutral-950 rounded-lg border border-neutral-800">
          {icon}
        </div>
      </div>
      
      <div>
        <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
        {subtitle && (
          <p className="text-sm text-neutral-400 mt-1">{subtitle}</p>
        )}
        {trend && (
          <p className={`text-xs mt-2 font-medium ${trendColor || 'text-neutral-500'}`}>
            {trend}
          </p>
        )}
      </div>
    </div>
  );
};
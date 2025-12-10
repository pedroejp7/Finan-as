import React from 'react';
import { Lightbulb } from 'lucide-react';
import { Insight } from '../types';

interface InsightsSectionProps {
  insights: Insight[];
}

export const InsightsSection: React.FC<InsightsSectionProps> = ({ insights }) => {
  if (insights.length === 0) {
    return null;
  }

  return (
    <div className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-yellow-500/10 rounded-lg">
          <Lightbulb className="w-5 h-5 text-yellow-500" />
        </div>
        <h3 className="text-lg font-semibold text-white">Insights Inteligentes</h3>
      </div>

      <div className="space-y-4">
        {insights.map((insight) => (
          <div 
            key={insight.id} 
            className="group flex items-center p-4 rounded-xl bg-neutral-950/50 border border-neutral-800/50 hover:border-neutral-700 transition-all animate-in fade-in slide-in-from-bottom-2"
          >
            {/* Colored Indicator Line */}
            <div 
              className={`
                w-1 h-8 rounded-full mr-4
                ${insight.type === 'positive' ? 'bg-emerald-500' : ''}
                ${insight.type === 'warning' ? 'bg-red-500' : ''}
                ${insight.type === 'neutral' ? 'bg-blue-500' : ''}
              `} 
            />
            
            <p className="text-neutral-300 text-sm md:text-base leading-relaxed">
              {insight.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
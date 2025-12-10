import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { DailyExpense, CategoryExpense } from '../types';

interface ChartsSectionProps {
  dailyData: DailyExpense[];
  categoryData: CategoryExpense[];
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({ dailyData, categoryData }) => {
  const hasData = dailyData.length > 0 || categoryData.length > 0;

  if (!hasData) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 bg-neutral-900 p-12 rounded-2xl border border-neutral-800/50 flex flex-col items-center justify-center text-center">
          <div className="bg-neutral-800 p-4 rounded-full mb-4">
            <svg className="w-8 h-8 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          </div>
          <h3 className="text-white font-semibold text-lg">Sem dados suficientes</h3>
          <p className="text-neutral-500 mt-2 max-w-sm">
            Adicione suas primeiras transações para visualizar os gráficos de desempenho e categorias.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Line Chart - Spending Over Time */}
      <div className="lg:col-span-2 bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50">
        <h3 className="text-lg font-semibold text-white mb-6">Fluxo de Despesas (Últimos dias)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid stroke="#262626" vertical={false} strokeDasharray="3 3" />
              <XAxis 
                dataKey="day" 
                stroke="#525252" 
                tickLine={false} 
                axisLine={false} 
                tick={{ fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                stroke="#525252" 
                tickLine={false} 
                axisLine={false} 
                tick={{ fontSize: 12 }} 
                tickFormatter={(value) => `R$${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#171717', 
                  borderColor: '#262626', 
                  borderRadius: '8px', 
                  color: '#fff' 
                }}
                itemStyle={{ color: '#10b981' }}
                cursor={{ stroke: '#262626' }}
                formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Valor']}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#10b981" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#171717', stroke: '#10b981', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#10b981' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart - Spending by Category */}
      <div className="lg:col-span-1 bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50">
        <h3 className="text-lg font-semibold text-white mb-6">Despesas por Categoria</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={80} 
                tick={{ fill: '#a3a3a3', fontSize: 12 }} 
                tickLine={false} 
                axisLine={false}
              />
              <Tooltip 
                 cursor={{fill: 'transparent'}}
                 contentStyle={{ 
                  backgroundColor: '#171717', 
                  borderColor: '#262626', 
                  borderRadius: '8px', 
                  color: '#fff' 
                }}
                formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Gasto']}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
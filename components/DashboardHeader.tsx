import React from 'react';
import { Plus } from 'lucide-react';

interface DashboardHeaderProps {
  onNewTransaction: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onNewTransaction }) => {
  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
        <p className="text-neutral-500 text-sm mt-1">Gerencie suas finanças pessoais.</p>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={onNewTransaction}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl transition-all font-semibold shadow-lg shadow-emerald-900/20 active:scale-95"
        >
          <Plus size={18} />
          <span>Nova Transação</span>
        </button>
      </div>
    </header>
  );
};
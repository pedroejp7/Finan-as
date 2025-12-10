import React from 'react';
import { Transaction } from '../types';
import { Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface TransactionsListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export const TransactionsList: React.FC<TransactionsListProps> = ({ transactions, onDelete }) => {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-8 bg-neutral-900 rounded-2xl border border-neutral-800/50">
        <div className="bg-neutral-800 p-4 rounded-full mb-4">
          <ArrowUpCircle className="w-8 h-8 text-neutral-500" />
        </div>
        <h3 className="text-white font-semibold text-lg">Nenhum registro encontrado</h3>
        <p className="text-neutral-500 mt-2">
          Suas transações aparecerão aqui. Adicione uma nova no Dashboard.
        </p>
      </div>
    );
  }

  // Sort by date desc
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="bg-neutral-900 rounded-2xl border border-neutral-800/50 overflow-hidden">
      <div className="p-6 border-b border-neutral-800">
        <h2 className="text-xl font-bold text-white">Meus Registros</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-neutral-950 text-neutral-400 text-sm uppercase font-medium">
            <tr>
              <th className="px-6 py-4">Data</th>
              <th className="px-6 py-4">Descrição</th>
              <th className="px-6 py-4">Categoria</th>
              <th className="px-6 py-4">Tipo</th>
              <th className="px-6 py-4 text-right">Valor</th>
              <th className="px-6 py-4 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {sortedTransactions.map((t) => (
              <tr key={t.id} className="hover:bg-neutral-800/30 transition-colors">
                <td className="px-6 py-4 text-neutral-300 font-medium whitespace-nowrap">
                  {new Date(t.date).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-6 py-4 text-white">
                  {t.description}
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 rounded-md bg-neutral-800 text-neutral-300 text-xs border border-neutral-700">
                    {t.category}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {t.type === 'income' ? (
                      <ArrowUpCircle size={16} className="text-emerald-500" />
                    ) : (
                      <ArrowDownCircle size={16} className="text-red-500" />
                    )}
                    <span className={t.type === 'income' ? 'text-emerald-500' : 'text-red-500'}>
                      {t.type === 'income' ? 'Entrada' : 'Saída'}
                    </span>
                  </div>
                </td>
                <td className={`px-6 py-4 text-right font-medium ${t.type === 'income' ? 'text-emerald-500' : 'text-white'}`}>
                  {t.type === 'expense' ? '- ' : '+ '}
                  {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => onDelete(t.id)}
                    className="p-2 text-neutral-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                    title="Excluir"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
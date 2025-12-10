import React, { useState, useMemo } from 'react';
import { Sidebar } from '../components/Sidebar';
import { DashboardHeader } from '../components/DashboardHeader';
import { SummaryCard } from '../components/SummaryCard';
import { ChartsSection } from '../components/ChartsSection';
import { InsightsSection } from '../components/InsightsSection';
import { TransactionModal } from '../components/TransactionModal';
import { TransactionsList } from '../components/TransactionsList';
import { 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Receipt, 
  PieChart,
  Loader2 
} from 'lucide-react';
import { DailyExpense, CategoryExpense, Insight } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { useTransactions } from '../hooks/useTransactions';

export const Dashboard: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Custom Hook for Firestore
  const { transactions, loading, addTransaction, deleteTransaction } = useTransactions();

  // --- Logic & Calculations (Memoized) ---
  const { 
    totalIncome, 
    totalExpense, 
    dailyData, 
    categoryData,
    topCategory,
    generatedInsights 
  } = useMemo(() => {
    
    let accIncome = 0;
    let accExpense = 0;
    const catMap: Record<string, number> = {};
    const dailyMap: Record<string, number> = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        accIncome += t.amount;
      } else {
        accExpense += t.amount;
        
        // Category Logic
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
        
        // Daily Logic - Handling date string YYYY-MM-DD
        if (t.date) {
            const [year, month, day] = t.date.split('-'); // 2024-02-25
            const dayStr = `${day}/${month}`;
            dailyMap[dayStr] = (dailyMap[dayStr] || 0) + t.amount;
        }
      }
    });

    const dailyDataArray: DailyExpense[] = Object.entries(dailyMap)
      .map(([day, value]) => ({ day, value }))
      // Simple string sort isn't perfect for dates but sufficient for this demo
      .sort((a, b) => a.day.localeCompare(b.day)); 

    const categoryDataArray: CategoryExpense[] = Object.entries(catMap)
      .map(([name, value]) => ({ 
        name, 
        value, 
        color: CATEGORY_COLORS[name] || '#a3a3a3' 
      }))
      .sort((a, b) => b.value - a.value);

    const topCat = categoryDataArray.length > 0 ? categoryDataArray[0] : null;

    // Insights
    const insightsList: Insight[] = [];
    if (topCat && accExpense > 0) {
      const pct = Math.round((topCat.value / accExpense) * 100);
      insightsList.push({
        id: 1,
        text: `A categoria ${topCat.name} representa ${pct}% de suas saídas totais.`,
        type: 'warning'
      });
    }
    if (accIncome > accExpense && accIncome > 0) {
      const savings = accIncome - accExpense;
      insightsList.push({
        id: 2,
        text: `Parabéns! Você está economizando R$ ${savings.toFixed(2)} neste período.`,
        type: 'positive'
      });
    } else if (accExpense > accIncome && accIncome > 0) {
      insightsList.push({
        id: 3,
        text: `Atenção: Seus gastos ultrapassaram seus ganhos em R$ ${(accExpense - accIncome).toFixed(2)}.`,
        type: 'warning'
      });
    }
    if (transactions.length === 0) {
      insightsList.push({
        id: 4,
        text: "Comece adicionando uma nova transação para gerar insights personalizados.",
        type: 'neutral'
      });
    }

    return {
      totalIncome: accIncome,
      totalExpense: accExpense,
      dailyData: dailyDataArray,
      categoryData: categoryDataArray,
      topCategory: topCat,
      generatedInsights: insightsList
    };
  }, [transactions]);

  const avgDaily = transactions.length > 0 && dailyData.length > 0
    ? totalExpense / dailyData.length 
    : 0;

  if (loading) {
      return (
          <div className="h-screen w-full bg-neutral-950 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          </div>
      )
  }

  return (
    <div className="flex h-screen w-full bg-neutral-950 text-neutral-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar activePage={currentView} onNavigate={setCurrentView} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto overflow-x-hidden">
        <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
          
          <DashboardHeader onNewTransaction={() => setIsModalOpen(true)} />

          {currentView === 'dashboard' ? (
            <>
              {/* Metrics */}
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <SummaryCard
                  title="Total Entradas"
                  value={`R$ ${totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                  icon={<ArrowUpCircle className="w-6 h-6 text-emerald-500" />}
                  trend="Acumulado total"
                  trendColor="text-emerald-500"
                />
                <SummaryCard
                  title="Total Saídas"
                  value={`R$ ${totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                  icon={<ArrowDownCircle className="w-6 h-6 text-red-500" />}
                  trend="Acumulado total"
                  trendColor="text-red-500"
                />
                <SummaryCard
                  title="Gasto Médio Diário"
                  value={`R$ ${avgDaily.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                  icon={<Receipt className="w-6 h-6 text-blue-400" />}
                  subtitle={dailyData.length > 0 ? `Baseado em ${dailyData.length} dias ativos` : "Sem dados"}
                />
                <SummaryCard
                  title="Maior Despesa"
                  value={topCategory ? `R$ ${topCategory.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00'}
                  subtitle={topCategory ? topCategory.name : '-'}
                  icon={<PieChart className="w-6 h-6 text-orange-400" />}
                />
              </section>

              <ChartsSection dailyData={dailyData} categoryData={categoryData} />
              <InsightsSection insights={generatedInsights} />
            </>
          ) : currentView === 'records' ? (
            <TransactionsList transactions={transactions} onDelete={deleteTransaction} />
          ) : (
             <div className="flex flex-col items-center justify-center h-64 text-neutral-500">
                <p>Em breve: Configurações de Perfil</p>
             </div>
          )}
        </div>
      </main>

      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={addTransaction} 
      />
    </div>
  );
};
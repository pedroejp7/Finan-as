import React, { useState, useEffect, useMemo } from 'react';
import { 
  collection, query, onSnapshot, addDoc, deleteDoc, doc 
} from "firebase/firestore";
import { signOut } from 'firebase/auth';
import { db, auth } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import NewTransactionModal from '../components/NewTransactionModal';
import { 
  LayoutDashboard, FileText, LogOut, Plus, ArrowUpCircle, 
  ArrowDownCircle, Receipt, PieChart, Trash2, Loader2, Lightbulb 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';

// --- CONSTANTS ---
const CATEGORY_COLORS = {
  'Alimentação': '#ef4444',
  'Casa': '#f97316',
  'Transporte': '#3b82f6',
  'Lazer': '#10b981',
  'Educação': '#f59e0b',
  'Saúde': '#ec4899',
  'Salário': '#84cc16',
  'Investimentos': '#6366f1',
  'Outros': '#a3a3a3',
};

// --- SUB-COMPONENTS (Consolidated for ease of use) ---

const Sidebar = ({ activePage, onNavigate }) => {
  const handleLogout = async () => {
    try { await signOut(auth); } catch (error) { console.error("Error signing out", error); }
  };

  const SidebarLink = ({ icon, label, active, onClick }) => (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-left
        ${active 
          ? 'bg-neutral-900 text-emerald-500 shadow-sm shadow-black/50' 
          : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900/50'}
      `}
    >
      <span className={active ? 'text-emerald-500' : 'text-neutral-500 group-hover:text-neutral-300'}>
        {icon}
      </span>
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <aside className="hidden md:flex flex-col w-64 h-full bg-neutral-950 border-r border-neutral-900 px-6 py-8">
      <div className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
          <span className="font-bold text-neutral-950 text-xl">F</span>
        </div>
        <span className="text-2xl font-bold tracking-tight text-white">
          Fin<span className="text-emerald-500">Wise</span>
        </span>
      </div>
      <nav className="flex-1 space-y-2">
        <SidebarLink icon={<LayoutDashboard size={20} />} label="Dashboard" active={activePage === 'dashboard'} onClick={() => onNavigate('dashboard')} />
        <SidebarLink icon={<FileText size={20} />} label="Registros" active={activePage === 'records'} onClick={() => onNavigate('records')} />
      </nav>
      <div className="pt-6 border-t border-neutral-900">
        <button onClick={handleLogout} className="flex items-center gap-3 text-neutral-400 hover:text-white transition-colors w-full p-2 rounded-lg hover:bg-neutral-900">
          <LogOut size={20} /> <span className="font-medium">Sair</span>
        </button>
      </div>
    </aside>
  );
};

const SummaryCard = ({ title, value, icon, subtitle, trendColor }) => (
  <div className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50 hover:border-neutral-700 transition-colors flex flex-col justify-between h-full">
    <div className="flex items-start justify-between mb-4">
      <span className="text-neutral-400 text-sm font-medium">{title}</span>
      <div className="p-2 bg-neutral-950 rounded-lg border border-neutral-800">{icon}</div>
    </div>
    <div>
      <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
      {subtitle && <p className="text-sm text-neutral-400 mt-1">{subtitle}</p>}
    </div>
  </div>
);

const ChartsSection = ({ dailyData, categoryData }) => {
  const hasData = dailyData.length > 0 || categoryData.length > 0;
  if (!hasData) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50">
        <h3 className="text-lg font-semibold text-white mb-6">Fluxo (Últimos dias)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer>
            <LineChart data={dailyData}>
              <CartesianGrid stroke="#262626" vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="day" stroke="#525252" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} dy={10} />
              <YAxis stroke="#525252" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} tickFormatter={(val) => `R$${val}`} />
              <RechartsTooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#10b981' }} formatter={(val) => [`R$ ${val.toFixed(2)}`, 'Valor']} />
              <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#171717', stroke: '#10b981', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#10b981' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="lg:col-span-1 bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50">
        <h3 className="text-lg font-semibold text-white mb-6">Categorias</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer>
            <BarChart data={categoryData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={80} tick={{ fill: '#a3a3a3', fontSize: 12 }} tickLine={false} axisLine={false} />
              <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px', color: '#fff' }} formatter={(val) => [`R$ ${val.toFixed(2)}`, 'Gasto']} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const TransactionsList = ({ transactions, onDelete }) => {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-neutral-900 rounded-2xl border border-neutral-800/50 text-center">
        <div className="bg-neutral-800 p-4 rounded-full mb-4"><ArrowUpCircle className="w-8 h-8 text-neutral-500" /></div>
        <h3 className="text-white font-semibold">Sem registros</h3>
        <p className="text-neutral-500 mt-2">Adicione uma nova transação.</p>
      </div>
    );
  }

  return (
    <div className="bg-neutral-900 rounded-2xl border border-neutral-800/50 overflow-hidden">
      <div className="p-6 border-b border-neutral-800"><h2 className="text-xl font-bold text-white">Registros</h2></div>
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
            {transactions.map((t) => (
              <tr key={t.id} className="hover:bg-neutral-800/30 transition-colors">
                <td className="px-6 py-4 text-neutral-300 font-medium whitespace-nowrap">{new Date(t.date).toLocaleDateString('pt-BR')}</td>
                <td className="px-6 py-4 text-white">{t.description}</td>
                <td className="px-6 py-4"><span className="px-2 py-1 rounded-md bg-neutral-800 text-neutral-300 text-xs border border-neutral-700">{t.category}</span></td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {t.type === 'income' ? <ArrowUpCircle size={16} className="text-emerald-500" /> : <ArrowDownCircle size={16} className="text-red-500" />}
                    <span className={t.type === 'income' ? 'text-emerald-500' : 'text-red-500'}>{t.type === 'income' ? 'Entrada' : 'Saída'}</span>
                  </div>
                </td>
                <td className={`px-6 py-4 text-right font-medium ${t.type === 'income' ? 'text-emerald-500' : 'text-white'}`}>
                  {t.type === 'expense' ? '- ' : '+ '}{t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </td>
                <td className="px-6 py-4 text-center">
                  <button onClick={() => onDelete(t.id)} className="p-2 text-neutral-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- MAIN DASHBOARD COMPONENT ---

const Dashboard = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  // Firestore Logic
  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, "users", currentUser.uid, "transactions"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort by date desc locally for display
      docs.sort((a, b) => new Date(b.date) - new Date(a.date));
      setTransactions(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const addTransaction = async (txData) => {
    if (!currentUser) return;
    await addDoc(collection(db, "users", currentUser.uid, "transactions"), txData);
  };

  const deleteTransaction = async (id) => {
    if (!currentUser) return;
    await deleteDoc(doc(db, "users", currentUser.uid, "transactions", id));
  };

  // Calculations
  const { totalIncome, totalExpense, dailyData, categoryData, topCategory, insights } = useMemo(() => {
    let accIncome = 0;
    let accExpense = 0;
    const catMap = {};
    const dailyMap = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        accIncome += t.amount;
      } else {
        accExpense += t.amount;
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
        if (t.date) {
            const [y, m, d] = t.date.split('-');
            const dayStr = `${d}/${m}`;
            dailyMap[dayStr] = (dailyMap[dayStr] || 0) + t.amount;
        }
      }
    });

    const dailyArr = Object.entries(dailyMap).map(([day, value]) => ({ day, value })).sort((a, b) => a.day.localeCompare(b.day));
    const catArr = Object.entries(catMap).map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || '#a3a3a3' })).sort((a, b) => b.value - a.value);
    
    // Insights Generation
    const newInsights = [];
    if (accIncome > accExpense && accIncome > 0) newInsights.push({ type: 'positive', text: `Economizando R$ ${(accIncome - accExpense).toFixed(2)}.` });
    else if (accExpense > accIncome) newInsights.push({ type: 'warning', text: `Gastos excederam ganhos em R$ ${(accExpense - accIncome).toFixed(2)}.` });
    
    return {
      totalIncome: accIncome,
      totalExpense: accExpense,
      dailyData: dailyArr,
      categoryData: catArr,
      topCategory: catArr[0],
      insights: newInsights
    };
  }, [transactions]);

  if (loading) return <div className="h-screen w-full bg-neutral-950 flex items-center justify-center"><Loader2 className="w-10 h-10 text-emerald-500 animate-spin" /></div>;

  return (
    <div className="flex h-screen w-full bg-neutral-950 text-neutral-100 overflow-hidden font-sans">
      <Sidebar activePage={currentView} onNavigate={setCurrentView} />
      
      <main className="flex-1 flex flex-col h-full overflow-y-auto overflow-x-hidden">
        <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
          
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div><h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1><p className="text-neutral-500 text-sm mt-1">Visão geral financeira.</p></div>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl transition-all font-semibold shadow-lg shadow-emerald-900/20 active:scale-95"><Plus size={18} /><span>Nova Transação</span></button>
          </header>

          {currentView === 'dashboard' ? (
            <>
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <SummaryCard title="Entradas" value={`R$ ${totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} icon={<ArrowUpCircle className="w-6 h-6 text-emerald-500" />} />
                <SummaryCard title="Saídas" value={`R$ ${totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} icon={<ArrowDownCircle className="w-6 h-6 text-red-500" />} />
                <SummaryCard title="Saldo" value={`R$ ${(totalIncome - totalExpense).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} icon={<Receipt className="w-6 h-6 text-blue-400" />} />
                <SummaryCard title="Maior Gasto" value={topCategory ? `R$ ${topCategory.value.toFixed(2)}` : '-'} subtitle={topCategory?.name} icon={<PieChart className="w-6 h-6 text-orange-400" />} />
              </section>
              <ChartsSection dailyData={dailyData} categoryData={categoryData} />
              {insights.length > 0 && (
                <div className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800/50">
                   <div className="flex items-center gap-2 mb-4"><Lightbulb className="w-5 h-5 text-yellow-500" /><h3 className="font-semibold text-white">Insights</h3></div>
                   {insights.map((ins, i) => (
                     <div key={i} className={`p-3 rounded-lg border border-neutral-800 ${ins.type === 'positive' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>{ins.text}</div>
                   ))}
                </div>
              )}
            </>
          ) : (
            <TransactionsList transactions={transactions} onDelete={deleteTransaction} />
          )}
        </div>
      </main>

      <NewTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={addTransaction} />
    </div>
  );
};

export default Dashboard;
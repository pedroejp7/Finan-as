import React from 'react';
import { LayoutDashboard, FileText, User, LogOut } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate }) => {
  
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  return (
    <aside className="hidden md:flex flex-col w-64 h-full bg-neutral-950 border-r border-neutral-900 px-6 py-8">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
          <span className="font-bold text-neutral-950 text-xl">F</span>
        </div>
        <span className="text-2xl font-bold tracking-tight text-white">
          Fin<span className="text-emerald-500">Wise</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        <SidebarLink 
          icon={<LayoutDashboard size={20} />} 
          label="Dashboard" 
          active={activePage === 'dashboard'} 
          onClick={() => onNavigate('dashboard')}
        />
        <SidebarLink 
          icon={<FileText size={20} />} 
          label="Meus Registros" 
          active={activePage === 'records'} 
          onClick={() => onNavigate('records')}
        />
      </nav>

      {/* Footer / Logout */}
      <div className="pt-6 border-t border-neutral-900">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 text-neutral-400 hover:text-white transition-colors w-full p-2 rounded-lg hover:bg-neutral-900"
        >
          <LogOut size={20} />
          <span className="font-medium">Sair</span>
        </button>
      </div>
    </aside>
  );
};

interface SidebarLinkProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ icon, label, active, onClick }) => {
  return (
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
};
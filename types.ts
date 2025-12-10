import React from 'react';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // ISO string YYYY-MM-DD
}

export interface DailyExpense {
  day: string;
  value: number;
}

export interface CategoryExpense {
  name: string;
  value: number;
  color: string;
}

export interface Insight {
  id: number;
  text: string;
  type: 'positive' | 'warning' | 'neutral';
}

export interface NavItem {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}
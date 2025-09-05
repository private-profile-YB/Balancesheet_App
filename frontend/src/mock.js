import { v4 as uuidv4 } from 'uuid';

// Mock transaction data
export const mockTransactions = [
  {
    id: uuidv4(),
    amount: 2500.00,
    type: 'income',
    description: 'Client Payment - Project Alpha',
    category: 'Sales',
    date: '2024-12-15',
    createdAt: new Date('2024-12-15').toISOString()
  },
  {
    id: uuidv4(),
    amount: -150.00,
    type: 'expense',
    description: 'Office Supplies',
    category: 'Office Supplies',
    date: '2024-12-14',
    createdAt: new Date('2024-12-14').toISOString()
  },
  {
    id: uuidv4(),
    amount: 1800.00,
    type: 'income',
    description: 'Consultation Fee',
    category: 'Services',
    date: '2024-12-13',
    createdAt: new Date('2024-12-13').toISOString()
  },
  {
    id: uuidv4(),
    amount: -300.00,
    type: 'expense',
    description: 'Marketing Campaign',
    category: 'Marketing',
    date: '2024-12-12',
    createdAt: new Date('2024-12-12').toISOString()
  },
  {
    id: uuidv4(),
    amount: 3200.00,
    type: 'income',
    description: 'Product Sales',
    category: 'Sales',
    date: '2024-12-10',
    createdAt: new Date('2024-12-10').toISOString()
  },
  {
    id: uuidv4(),
    amount: -450.00,
    type: 'expense',
    description: 'Equipment Purchase',
    category: 'Equipment',
    date: '2024-12-08',
    createdAt: new Date('2024-12-08').toISOString()
  },
  {
    id: uuidv4(),
    amount: 1200.00,
    type: 'income',
    description: 'Monthly Retainer',
    category: 'Services',
    date: '2024-12-05',
    createdAt: new Date('2024-12-05').toISOString()
  },
  {
    id: uuidv4(),
    amount: -75.00,
    type: 'expense',
    description: 'Software Subscription',
    category: 'Software',
    date: '2024-12-03',
    createdAt: new Date('2024-12-03').toISOString()
  }
];

// Standard business categories
export const standardCategories = [
  'Sales',
  'Services',
  'Office Supplies',
  'Marketing',
  'Equipment',
  'Software',
  'Travel',
  'Utilities',
  'Insurance',
  'Professional Services',
  'Rent',
  'Inventory',
  'Other'
];

// Mock custom categories (user can add more)
export const mockCustomCategories = [
  'Consulting',
  'Training',
  'Freelance Work'
];

// Generate chart data for trends
export const generateChartData = (transactions, dateRange) => {
  const { startDate, endDate } = dateRange;
  const filteredTransactions = transactions.filter(t => {
    const transactionDate = new Date(t.date);
    return transactionDate >= startDate && transactionDate <= endDate;
  });

  // Group by month
  const monthlyData = {};
  filteredTransactions.forEach(transaction => {
    const date = new Date(transaction.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { income: 0, expenses: 0, date: monthKey };
    }
    
    if (transaction.type === 'income') {
      monthlyData[monthKey].income += transaction.amount;
    } else {
      monthlyData[monthKey].expenses += Math.abs(transaction.amount);
    }
  });

  return Object.values(monthlyData).sort((a, b) => a.date.localeCompare(b.date));
};

// Calculate financial summary
export const calculateFinancialSummary = (transactions) => {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
  const netProfit = totalIncome - totalExpenses;
  const totalTransactions = transactions.length;
  
  return {
    totalIncome,
    totalExpenses,
    netProfit,
    totalTransactions
  };
};

// Mock localStorage functions
export const mockLocalStorage = {
  getTransactions: () => {
    const stored = localStorage.getItem('balance_sheet_transactions');
    return stored ? JSON.parse(stored) : mockTransactions;
  },
  
  saveTransactions: (transactions) => {
    localStorage.setItem('balance_sheet_transactions', JSON.stringify(transactions));
  },
  
  getCustomCategories: () => {
    const stored = localStorage.getItem('balance_sheet_custom_categories');
    return stored ? JSON.parse(stored) : mockCustomCategories;
  },
  
  saveCustomCategories: (categories) => {
    localStorage.setItem('balance_sheet_custom_categories', JSON.stringify(categories));
  }
};
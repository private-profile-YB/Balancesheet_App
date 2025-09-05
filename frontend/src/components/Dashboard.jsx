import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { CalendarDays, TrendingUp, TrendingDown, DollarSign, Receipt } from 'lucide-react';
import { mockLocalStorage, calculateFinancialSummary, generateChartData } from '../mock';
import FinancialChart from './FinancialChart';
import TransactionForm from './TransactionForm';
import TransactionHistory from './TransactionHistory';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [dateRange, setDateRange] = useState({
    startDate: startOfMonth(subMonths(new Date(), 11)),
    endDate: endOfMonth(new Date())
  });
  const [showAddTransaction, setShowAddTransaction] = useState(false);

  useEffect(() => {
    const storedTransactions = mockLocalStorage.getTransactions();
    setTransactions(storedTransactions);
  }, []);

  const financialSummary = calculateFinancialSummary(transactions);
  const chartData = generateChartData(transactions, dateRange);

  const handleAddTransaction = (newTransaction) => {
    const updatedTransactions = [newTransaction, ...transactions];
    setTransactions(updatedTransactions);
    mockLocalStorage.saveTransactions(updatedTransactions);
    setShowAddTransaction(false);
  };

  const handleDeleteTransaction = (transactionId) => {
    const updatedTransactions = transactions.filter(t => t.id !== transactionId);
    setTransactions(updatedTransactions);
    mockLocalStorage.saveTransactions(updatedTransactions);
  };

  const exportToExcel = () => {
    // Create CSV content
    const headers = ['Date', 'Type', 'Amount', 'Description', 'Category'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        t.date,
        t.type,
        t.amount,
        `"${t.description}"`,
        t.category
      ].join(','))
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `balance_sheet_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent mb-2">
              Balance Sheet Dashboard
            </h1>
            <p className="text-gray-400">Track your business finances with precision</p>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <Button 
              onClick={exportToExcel}
              variant="outline" 
              className="border-emerald-500 text-emerald-400 hover:bg-emerald-500 hover:text-white"
            >
              <Receipt className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
            <Button 
              onClick={() => setShowAddTransaction(!showAddTransaction)}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Add Transaction
            </Button>
          </div>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Income</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-400">
                ${financialSummary.totalIncome.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-400">
                ${financialSummary.totalExpenses.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Net Profit/Loss</CardTitle>
              <DollarSign className={`h-4 w-4 ${financialSummary.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${financialSummary.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                ${financialSummary.netProfit.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Transactions</CardTitle>
              <CalendarDays className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-400">
                {financialSummary.totalTransactions}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add Transaction Form */}
        {showAddTransaction && (
          <div className="mb-8">
            <TransactionForm 
              onSubmit={handleAddTransaction}
              onCancel={() => setShowAddTransaction(false)}
            />
          </div>
        )}

        {/* Financial Trends Chart */}
        <div className="mb-8">
          <FinancialChart 
            data={chartData} 
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
          />
        </div>

        {/* Transaction History */}
        <TransactionHistory 
          transactions={transactions}
          onDeleteTransaction={handleDeleteTransaction}
        />
      </div>
    </div>
  );
};

export default Dashboard;
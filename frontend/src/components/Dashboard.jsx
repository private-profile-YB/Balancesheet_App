import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { CalendarDays, TrendingUp, TrendingDown, DollarSign, Receipt, Loader2 } from 'lucide-react';
import { transactionAPI, exportAPI, calculateFinancialSummary, generateChartData } from '../api/api';
import FinancialChart from './FinancialChart';
import TransactionForm from './TransactionForm';
import TransactionHistory from './TransactionHistory';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { useToast } from '../hooks/use-toast';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: startOfMonth(subMonths(new Date(), 11)),
    endDate: endOfMonth(new Date())
  });
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await transactionAPI.getAll();
      setTransactions(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load transactions. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const financialSummary = calculateFinancialSummary(transactions);
  const chartData = generateChartData(transactions, dateRange);

  const handleAddTransaction = async (newTransactionData) => {
    try {
      const newTransaction = await transactionAPI.create(newTransactionData);
      setTransactions(prev => [newTransaction, ...prev]);
      setShowAddTransaction(false);
      toast({
        title: "Success",
        description: "Transaction added successfully!",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add transaction. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteTransaction = async (transactionId) => {
    try {
      await transactionAPI.delete(transactionId);
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
      toast({
        title: "Success",
        description: "Transaction deleted successfully!",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete transaction. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      await exportAPI.excel();
      toast({
        title: "Success",
        description: "Data exported successfully!",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <span className="text-xl">Loading your balance sheet...</span>
        </div>
      </div>
    );
  }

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
              onClick={handleExportExcel}
              disabled={exporting}
              variant="outline" 
              className="border-emerald-500 text-emerald-400 hover:bg-emerald-500 hover:text-white"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Receipt className="w-4 h-4 mr-2" />
              )}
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
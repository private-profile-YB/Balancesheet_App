import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { CalendarDays, TrendingUp, TrendingDown, DollarSign, Receipt, Loader2, Download, Upload } from 'lucide-react';
import { dataManager } from '../utils/dataManager';
import FinancialChart from './FinancialChart';
import TransactionForm from './TransactionForm';
import TransactionHistory from './TransactionHistory';
import GitHubSetup from './GitHubSetup';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { useToast } from '../hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [storageStatus, setStorageStatus] = useState({});
  const [dateRange, setDateRange] = useState({
    startDate: startOfMonth(subMonths(new Date(), 11)),
    endDate: endOfMonth(new Date())
  });
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoading(true);
      await dataManager.initialize();
      setStorageStatus(dataManager.getStorageStatus());
      await loadTransactions();
    } catch (error) {
      console.error('Failed to initialize app:', error);
      toast({
        title: "Error",
        description: "Failed to initialize the app. Please refresh the page.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async () => {
    try {
      const data = await dataManager.getAllTransactions();
      // Sort by date descending
      const sortedData = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setTransactions(sortedData);
    } catch (error) {
      console.error('Error loading transactions:', error);
      toast({
        title: "Error",
        description: "Failed to load transactions. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleStorageConfigured = async () => {
    setStorageStatus(dataManager.getStorageStatus());
    await loadTransactions();
    toast({
      title: "Storage Updated",
      description: "Data storage configuration has been updated.",
      variant: "default"
    });
  };

  const calculateFinancialSummary = (transactions) => {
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

  const generateChartData = (transactions, dateRange) => {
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

  const financialSummary = calculateFinancialSummary(transactions);
  const chartData = generateChartData(transactions, dateRange);

  const handleAddTransaction = async (newTransactionData) => {
    try {
      const newTransaction = {
        id: uuidv4(),
        amount: newTransactionData.type === 'expense' ? -Math.abs(newTransactionData.amount) : Math.abs(newTransactionData.amount),
        type: newTransactionData.type,
        description: newTransactionData.description,
        category: newTransactionData.category,
        date: newTransactionData.date,
        createdAt: new Date().toISOString()
      };

      await dataManager.addTransaction(newTransaction);
      setTransactions(prev => [newTransaction, ...prev]);
      setShowAddTransaction(false);
      toast({
        title: "Success",
        description: "Transaction added successfully!",
        variant: "default"
      });
    } catch (error) {
      console.error('Error adding transaction:', error);
      toast({
        title: "Error",
        description: "Failed to add transaction. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteTransaction = async (transactionId) => {
    try {
      await dataManager.deleteTransaction(transactionId);
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
      toast({
        title: "Success",
        description: "Transaction deleted successfully!",
        variant: "default"
      });
    } catch (error) {
      console.error('Error deleting transaction:', error);
      toast({
        title: "Error",
        description: "Failed to delete transaction. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleExportData = async () => {
    try {
      setExporting(true);
      const data = await dataManager.exportData();
      
      // Create CSV for Excel compatibility
      const csvData = [
        ['Date', 'Type', 'Amount', 'Description', 'Category', 'Created At'],
        ...transactions.map(t => [
          t.date,
          t.type,
          t.amount,
          t.description,
          t.category,
          t.createdAt
        ])
      ].map(row => row.join(',')).join('\n');
      
      // Download CSV
      const csvBlob = new Blob([csvData], { type: 'text/csv' });
      const csvUrl = URL.createObjectURL(csvBlob);
      const csvLink = document.createElement('a');
      csvLink.href = csvUrl;
      csvLink.download = `balance_sheet_${format(new Date(), 'yyyy-MM-dd')}.csv`;
      csvLink.click();
      URL.revokeObjectURL(csvUrl);
      
      // Also create JSON backup
      const jsonBlob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const jsonUrl = URL.createObjectURL(jsonBlob);
      const jsonLink = document.createElement('a');
      jsonLink.href = jsonUrl;
      jsonLink.download = `balance_sheet_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
      jsonLink.click();
      URL.revokeObjectURL(jsonUrl);
      
      toast({
        title: "Success",
        description: storageStatus.usingGitHub ? 
          "Data exported from GitHub storage! CSV and JSON files downloaded." :
          "Data exported from local storage! CSV and JSON files downloaded.",
        variant: "default"
      });
    } catch (error) {
      console.error('Error exporting data:', error);
      toast({
        title: "Error",
        description: "Failed to export data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setExporting(false);
    }
  };

  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        await dataManager.importData(data);
        await loadTransactions();
        toast({
          title: "Success",
          description: "Data imported successfully!",
          variant: "default"
        });
      } catch (error) {
        console.error('Error importing data:', error);
        toast({
          title: "Error",
          description: "Failed to import data. Please check the file format.",
          variant: "destructive"
        });
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-xl">Loading your balance sheet...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent mb-2">
              Balance Sheet Dashboard
            </h1>
            <p className="text-gray-600">Track your business finances with precision</p>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              className="hidden"
              id="import-data"
            />
            <label htmlFor="import-data">
              <Button 
                variant="outline" 
                className="border-blue-500 text-blue-600 hover:bg-blue-50 cursor-pointer"
                asChild
              >
                <span>
                  <Upload className="w-4 h-4 mr-2" />
                  Import Data
                </span>
              </Button>
            </label>
            <Button 
              onClick={handleExportData}
              disabled={exporting}
              variant="outline" 
              className="border-emerald-500 text-emerald-600 hover:bg-emerald-50"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Export Data
            </Button>
            <Button 
              onClick={() => setShowAddTransaction(!showAddTransaction)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Add Transaction
            </Button>
          </div>
        </div>

        {/* GitHub Setup */}
        <GitHubSetup 
          onConfigured={handleStorageConfigured}
          storageStatus={storageStatus}
        />

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border-gray-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Income</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">
                ${financialSummary.totalIncome.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">
                ${financialSummary.totalExpenses.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Net Profit/Loss</CardTitle>
              <DollarSign className={`h-4 w-4 ${financialSummary.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${financialSummary.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                ${financialSummary.netProfit.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Transactions</CardTitle>
              <CalendarDays className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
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
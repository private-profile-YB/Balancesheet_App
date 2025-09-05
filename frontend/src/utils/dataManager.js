import { githubStorage } from './githubStorage';
import { balanceSheetDB, initializeDB } from './storage';
import { v4 as uuidv4 } from 'uuid';

// Data Manager - Handles both local IndexedDB and GitHub storage
class DataManager {
  constructor() {
    this.useGitHub = false;
    this.currentSha = null;
  }

  // Initialize data storage
  async initialize() {
    // Always initialize IndexedDB as fallback
    await initializeDB();
    
    // Check if GitHub is configured
    if (githubStorage.loadConfig()) {
      try {
        const isValid = await githubStorage.validateRepository();
        if (isValid) {
          this.useGitHub = true;
          await githubStorage.initializeRepository();
          console.log('✅ GitHub storage initialized successfully');
        } else {
          console.log('⚠️ GitHub config invalid, using local storage');
          this.useGitHub = false;
        }
      } catch (error) {
        console.error('GitHub initialization failed, using local storage:', error);
        this.useGitHub = false;
      }
    }
  }

  // Configure GitHub storage
  async configureGitHub(owner, repo, token) {
    try {
      githubStorage.initialize(owner, repo, token);
      
      const isValid = await githubStorage.validateRepository();
      if (!isValid) {
        throw new Error('Invalid repository or token');
      }
      
      await githubStorage.initializeRepository();
      this.useGitHub = true;
      
      // Sync local data to GitHub if any exists
      await this.syncLocalToGitHub();
      
      return true;
    } catch (error) {
      githubStorage.clearConfig();
      throw error;
    }
  }

  // Sync local IndexedDB data to GitHub
  async syncLocalToGitHub() {
    try {
      const localTransactions = await balanceSheetDB.getAllTransactions();
      const localCategories = await balanceSheetDB.getAllCategories();
      
      if (localTransactions.length > 0 || localCategories.length > 0) {
        const githubData = await githubStorage.getFileContent();
        this.currentSha = githubData.sha;
        
        // Merge local data with GitHub data (local takes priority for conflicts)
        const mergedData = {
          transactions: [...localTransactions, ...githubData.transactions.filter(
            gt => !localTransactions.some(lt => lt.id === gt.id)
          )],
          categories: [...localCategories, ...githubData.categories.filter(
            gc => !localCategories.some(lc => lc.id === gc.id)
          )],
          lastUpdated: new Date().toISOString(),
          version: '1.0'
        };
        
        this.currentSha = await githubStorage.saveFileContent(mergedData, this.currentSha);
        console.log('✅ Local data synced to GitHub');
      }
    } catch (error) {
      console.error('Error syncing local data to GitHub:', error);
    }
  }

  // Get all transactions
  async getAllTransactions() {
    if (this.useGitHub) {
      try {
        const data = await githubStorage.getFileContent();
        this.currentSha = data.sha;
        return data.transactions || [];
      } catch (error) {
        console.error('Error loading from GitHub, falling back to local:', error);
        return await balanceSheetDB.getAllTransactions();
      }
    }
    return await balanceSheetDB.getAllTransactions();
  }

  // Add transaction
  async addTransaction(transaction) {
    if (this.useGitHub) {
      try {
        const data = await githubStorage.getFileContent();
        this.currentSha = data.sha;
        
        data.transactions = data.transactions || [];
        data.transactions.unshift(transaction); // Add to beginning
        data.lastUpdated = new Date().toISOString();
        
        this.currentSha = await githubStorage.saveFileContent(data, this.currentSha);
        
        // Also save to local as backup
        await balanceSheetDB.addTransaction(transaction);
        
        return transaction;
      } catch (error) {
        console.error('Error saving to GitHub, saving locally:', error);
        return await balanceSheetDB.addTransaction(transaction);
      }
    }
    return await balanceSheetDB.addTransaction(transaction);
  }

  // Delete transaction
  async deleteTransaction(transactionId) {
    if (this.useGitHub) {
      try {
        const data = await githubStorage.getFileContent();
        this.currentSha = data.sha;
        
        data.transactions = (data.transactions || []).filter(t => t.id !== transactionId);
        data.lastUpdated = new Date().toISOString();
        
        this.currentSha = await githubStorage.saveFileContent(data, this.currentSha);
        
        // Also delete from local
        await balanceSheetDB.deleteTransaction(transactionId);
        
        return true;
      } catch (error) {
        console.error('Error deleting from GitHub, deleting locally:', error);
        return await balanceSheetDB.deleteTransaction(transactionId);
      }
    }
    return await balanceSheetDB.deleteTransaction(transactionId);
  }

  // Get all categories
  async getAllCategories() {
    if (this.useGitHub) {
      try {
        const data = await githubStorage.getFileContent();
        return data.categories || [];
      } catch (error) {
        console.error('Error loading categories from GitHub, falling back to local:', error);
        return await balanceSheetDB.getAllCategories();
      }
    }
    return await balanceSheetDB.getAllCategories();
  }

  // Add category
  async addCategory(category) {
    if (this.useGitHub) {
      try {
        const data = await githubStorage.getFileContent();
        this.currentSha = data.sha;
        
        data.categories = data.categories || [];
        data.categories.push(category);
        data.lastUpdated = new Date().toISOString();
        
        this.currentSha = await githubStorage.saveFileContent(data, this.currentSha);
        
        // Also save to local
        await balanceSheetDB.addCategory(category);
        
        return category;
      } catch (error) {
        console.error('Error saving category to GitHub, saving locally:', error);
        return await balanceSheetDB.addCategory(category);
      }
    }
    return await balanceSheetDB.addCategory(category);
  }

  // Export data
  async exportData() {
    if (this.useGitHub) {
      try {
        const data = await githubStorage.getFileContent();
        return {
          transactions: data.transactions || [],
          categories: data.categories || [],
          exportDate: new Date().toISOString(),
          source: 'github',
          version: data.version || '1.0'
        };
      } catch (error) {
        console.error('Error exporting from GitHub, exporting local:', error);
      }
    }
    
    // Fallback to local export
    const transactions = await balanceSheetDB.getAllTransactions();
    const categories = await balanceSheetDB.getAllCategories();
    return {
      transactions,
      categories,
      exportDate: new Date().toISOString(),
      source: 'local',
      version: '1.0'
    };
  }

  // Import data
  async importData(importedData) {
    if (this.useGitHub) {
      try {
        const data = {
          transactions: importedData.transactions || [],
          categories: importedData.categories || [],
          lastUpdated: new Date().toISOString(),
          version: importedData.version || '1.0'
        };
        
        this.currentSha = await githubStorage.saveFileContent(data, null); // null SHA to overwrite
        
        // Also import to local
        await balanceSheetDB.importData(importedData);
        
        return true;
      } catch (error) {
        console.error('Error importing to GitHub, importing locally:', error);
      }
    }
    
    return await balanceSheetDB.importData(importedData);
  }

  // Get storage status
  getStorageStatus() {
    return {
      usingGitHub: this.useGitHub,
      hasGitHubConfig: githubStorage.loadConfig(),
      owner: githubStorage.owner,
      repo: githubStorage.repo
    };
  }

  // Disconnect from GitHub
  disconnectGitHub() {
    githubStorage.clearConfig();
    this.useGitHub = false;
    this.currentSha = null;
  }
}

// Create global instance
export const dataManager = new DataManager();
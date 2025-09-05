// IndexedDB storage utility for permanent local storage
class BalanceSheetDB {
  constructor() {
    this.dbName = 'BalanceSheetDB';
    this.version = 1;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      
      request.onerror = () => reject(request.error);
      
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create transactions store
        if (!db.objectStoreNames.contains('transactions')) {
          const transactionStore = db.createObjectStore('transactions', { keyPath: 'id' });
          transactionStore.createIndex('date', 'date', { unique: false });
          transactionStore.createIndex('category', 'category', { unique: false });
        }
        
        // Create categories store
        if (!db.objectStoreNames.contains('categories')) {
          const categoryStore = db.createObjectStore('categories', { keyPath: 'id' });
          categoryStore.createIndex('name', 'name', { unique: true });
        }
      };
    });
  }

  async addTransaction(transaction) {
    const tx = this.db.transaction(['transactions'], 'readwrite');
    const store = tx.objectStore('transactions');
    await store.add(transaction);
    return transaction;
  }

  async getAllTransactions() {
    const tx = this.db.transaction(['transactions'], 'readonly');
    const store = tx.objectStore('transactions');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTransaction(id) {
    const tx = this.db.transaction(['transactions'], 'readwrite');
    const store = tx.objectStore('transactions');
    await store.delete(id);
    return true;
  }

  async addCategory(category) {
    const tx = this.db.transaction(['categories'], 'readwrite');
    const store = tx.objectStore('categories');
    await store.add(category);
    return category;
  }

  async getAllCategories() {
    const tx = this.db.transaction(['categories'], 'readonly');
    const store = tx.objectStore('categories');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async initializeDefaultCategories() {
    const standardCategories = [
      'Sales', 'Services', 'Office Supplies', 'Marketing', 'Equipment',
      'Software', 'Travel', 'Utilities', 'Insurance', 'Professional Services',
      'Rent', 'Inventory', 'Other'
    ];

    const existingCategories = await this.getAllCategories();
    if (existingCategories.length === 0) {
      for (const catName of standardCategories) {
        await this.addCategory({
          id: `std-${catName.toLowerCase().replace(/\s+/g, '-')}`,
          name: catName,
          isCustom: false,
          createdAt: new Date().toISOString()
        });
      }
    }
  }

  // Export data for backup
  async exportData() {
    const transactions = await this.getAllTransactions();
    const categories = await this.getAllCategories();
    
    return {
      transactions,
      categories,
      exportDate: new Date().toISOString(),
      version: this.version
    };
  }

  // Import data from backup
  async importData(data) {
    // Clear existing data
    await this.clearAllData();
    
    // Import transactions
    for (const transaction of data.transactions || []) {
      await this.addTransaction(transaction);
    }
    
    // Import categories
    for (const category of data.categories || []) {
      await this.addCategory(category);
    }
  }

  async clearAllData() {
    const tx = this.db.transaction(['transactions', 'categories'], 'readwrite');
    await tx.objectStore('transactions').clear();
    await tx.objectStore('categories').clear();
  }
}

// Create global instance
export const balanceSheetDB = new BalanceSheetDB();

// Initialize database
export const initializeDB = async () => {
  await balanceSheetDB.init();
  await balanceSheetDB.initializeDefaultCategories();
};
// GitHub Storage - Use your GitHub repository as free persistent storage
class GitHubStorage {
  constructor() {
    this.owner = ''; // Will be set from environment or user input
    this.repo = ''; // Will be set from environment or user input  
    this.token = ''; // Will be set from environment or user input
    this.branch = 'main';
    this.dataFile = 'data/balance-sheet.json';
    this.apiUrl = 'https://api.github.com';
  }

  // Initialize with repository details
  initialize(owner, repo, token) {
    this.owner = owner;
    this.repo = repo;
    this.token = token;
    
    // Store in localStorage for subsequent visits
    localStorage.setItem('github_owner', owner);
    localStorage.setItem('github_repo', repo);
    localStorage.setItem('github_token', token);
  }

  // Load stored GitHub config
  loadConfig() {
    this.owner = localStorage.getItem('github_owner') || '';
    this.repo = localStorage.getItem('github_repo') || '';
    this.token = localStorage.getItem('github_token') || '';
    return !!(this.owner && this.repo && this.token);
  }

  // Get file content from GitHub
  async getFileContent() {
    if (!this.owner || !this.repo || !this.token) {
      throw new Error('GitHub configuration not set');
    }

    try {
      const response = await fetch(
        `${this.apiUrl}/repos/${this.owner}/${this.repo}/contents/${this.dataFile}`,
        {
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json',
          },
        }
      );

      if (response.status === 404) {
        // File doesn't exist yet, return empty data structure
        return {
          transactions: [],
          categories: [],
          sha: null
        };
      }

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }

      const data = await response.json();
      const content = JSON.parse(atob(data.content));
      
      return {
        ...content,
        sha: data.sha // Need this for updates
      };
    } catch (error) {
      console.error('Error getting file from GitHub:', error);
      throw error;
    }
  }

  // Save file content to GitHub
  async saveFileContent(data, sha = null) {
    if (!this.owner || !this.repo || !this.token) {
      throw new Error('GitHub configuration not set');
    }

    try {
      const content = btoa(JSON.stringify(data, null, 2));
      
      const body = {
        message: `Update balance sheet data - ${new Date().toISOString()}`,
        content: content,
        branch: this.branch
      };

      if (sha) {
        body.sha = sha; // Required for updates
      }

      const response = await fetch(
        `${this.apiUrl}/repos/${this.owner}/${this.repo}/contents/${this.dataFile}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body)
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`GitHub API error: ${response.status} - ${errorData.message}`);
      }

      const result = await response.json();
      return result.content.sha; // Return new SHA for next update
    } catch (error) {
      console.error('Error saving file to GitHub:', error);
      throw error;
    }
  }

  // Check if repository exists and is accessible
  async validateRepository() {
    if (!this.owner || !this.repo || !this.token) {
      return false;
    }

    try {
      const response = await fetch(
        `${this.apiUrl}/repos/${this.owner}/${this.repo}`,
        {
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json',
          },
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Repository validation failed:', error);
      return false;
    }
  }

  // Create the data directory and file if it doesn't exist
  async initializeRepository() {
    try {
      // Try to get existing file first
      const existingData = await this.getFileContent();
      
      if (!existingData.sha) {
        // File doesn't exist, create initial structure
        const initialData = {
          transactions: [],
          categories: [
            { id: 'std-sales', name: 'Sales', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-services', name: 'Services', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-office-supplies', name: 'Office Supplies', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-marketing', name: 'Marketing', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-equipment', name: 'Equipment', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-software', name: 'Software', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-travel', name: 'Travel', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-utilities', name: 'Utilities', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-insurance', name: 'Insurance', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-professional-services', name: 'Professional Services', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-rent', name: 'Rent', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-inventory', name: 'Inventory', isCustom: false, createdAt: new Date().toISOString() },
            { id: 'std-other', name: 'Other', isCustom: false, createdAt: new Date().toISOString() }
          ],
          lastUpdated: new Date().toISOString(),
          version: '1.0'
        };
        
        await this.saveFileContent(initialData);
      }
      
      return true;
    } catch (error) {
      console.error('Error initializing repository:', error);
      throw error;
    }
  }

  // Clear stored configuration
  clearConfig() {
    localStorage.removeItem('github_owner');
    localStorage.removeItem('github_repo');
    localStorage.removeItem('github_token');
    this.owner = '';
    this.repo = '';
    this.token = '';
  }
}

// Create global instance
export const githubStorage = new GitHubStorage();
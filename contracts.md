# Backend Implementation Contracts

## API Endpoints to Implement

### 1. Transaction Management
- **GET /api/transactions** - Retrieve all transactions
- **POST /api/transactions** - Create new transaction
- **DELETE /api/transactions/{id}** - Delete transaction by ID

### 2. Category Management
- **GET /api/categories** - Get all categories (standard + custom)
- **POST /api/categories** - Add new custom category

### 3. Export Functionality
- **GET /api/export/excel** - Export transactions as Excel/CSV file

## Data Models

### Transaction Model
```json
{
  "id": "string (UUID)",
  "amount": "float (positive for income, negative for expense)",
  "type": "string (income/expense)",
  "description": "string",
  "category": "string",
  "date": "string (YYYY-MM-DD)",
  "createdAt": "string (ISO datetime)"
}
```

### Category Model
```json
{
  "id": "string (UUID)",
  "name": "string",
  "isCustom": "boolean"
}
```

## Mock Data Replacement

### Current Mock Data in `mock.js`:
- `mockTransactions[]` - Replace with API calls to GET/POST/DELETE transactions
- `standardCategories[]` - Keep as static data
- `mockCustomCategories[]` - Replace with API call to GET custom categories
- `mockLocalStorage` functions - Replace with actual API calls

### Frontend Integration Changes:

1. **Dashboard.jsx**:
   - Replace `mockLocalStorage.getTransactions()` with API call to `/api/transactions`
   - Replace `mockLocalStorage.saveTransactions()` with API calls to POST/DELETE endpoints

2. **TransactionForm.jsx**:
   - Replace category storage with API calls to `/api/categories`
   - Submit form data to POST `/api/transactions`

3. **TransactionHistory.jsx**:
   - Delete functionality calls DELETE `/api/transactions/{id}`

## Storage Strategy for GitHub Deployment

Since deploying to GitHub (Vercel/Netlify/etc.) without paid database services:

### Local Development:
- Use local JSON file storage in `/app/backend/data/` directory
- File-based persistence for development and local use

### Production Deployment:
- Enhanced localStorage with automatic backup/restore functionality
- Export/Import features for data portability
- Maintain data in browser storage with robust backup options

## Implementation Priority:
1. Create MongoDB models and endpoints
2. Replace frontend mock calls with API calls  
3. Add robust error handling and validation
4. Implement Excel export endpoint
5. Test full CRUD operations
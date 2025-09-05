from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class Transaction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    amount: float
    type: str  # 'income' or 'expense'
    description: str
    category: str
    date: str  # YYYY-MM-DD format
    createdAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class TransactionCreate(BaseModel):
    amount: float
    type: str
    description: str
    category: str
    date: str

class Category(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    isCustom: bool = True
    createdAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class CategoryCreate(BaseModel):
    name: str

class FinancialSummary(BaseModel):
    totalIncome: float
    totalExpenses: float
    netProfit: float
    totalTransactions: int

# Standard business categories
STANDARD_CATEGORIES = [
    "Sales",
    "Services", 
    "Office Supplies",
    "Marketing",
    "Equipment",
    "Software",
    "Travel",
    "Utilities",
    "Insurance",
    "Professional Services",
    "Rent",
    "Inventory",
    "Other"
]
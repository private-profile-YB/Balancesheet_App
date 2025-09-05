from fastapi import APIRouter, HTTPException, Response
from typing import List
import csv
import io
from datetime import datetime
import logging

from .models import (
    Transaction, TransactionCreate, 
    Category, CategoryCreate, 
    FinancialSummary, STANDARD_CATEGORIES
)
from .database import database

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/transactions", response_model=List[Transaction])
async def get_transactions():
    """Get all transactions"""
    try:
        transactions = await database.get_transactions()
        return transactions
    except Exception as e:
        logger.error(f"Error in get_transactions: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch transactions")

@router.post("/transactions", response_model=Transaction)
async def create_transaction(transaction_data: TransactionCreate):
    """Create a new transaction"""
    try:
        # Convert to Transaction model
        transaction = Transaction(**transaction_data.dict())
        
        # Ensure amount is negative for expenses
        if transaction.type == "expense" and transaction.amount > 0:
            transaction.amount = -transaction.amount
        elif transaction.type == "income" and transaction.amount < 0:
            transaction.amount = abs(transaction.amount)
            
        created_transaction = await database.create_transaction(transaction)
        return created_transaction
    except Exception as e:
        logger.error(f"Error in create_transaction: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create transaction: {str(e)}")

@router.delete("/transactions/{transaction_id}")
async def delete_transaction(transaction_id: str):
    """Delete a transaction"""
    try:
        success = await database.delete_transaction(transaction_id)
        if success:
            return {"message": "Transaction deleted successfully"}
        else:
            raise HTTPException(status_code=404, detail="Transaction not found")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_transaction: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete transaction")

@router.get("/categories", response_model=List[Category])
async def get_categories():
    """Get all categories (standard + custom)"""
    try:
        categories = await database.get_categories()
        return categories
    except Exception as e:
        logger.error(f"Error in get_categories: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch categories")

@router.post("/categories", response_model=Category)
async def create_category(category_data: CategoryCreate):
    """Create a new custom category"""
    try:
        category = Category(name=category_data.name, isCustom=True)
        created_category = await database.create_category(category)
        return created_category
    except Exception as e:
        logger.error(f"Error in create_category: {str(e)}")
        if "already exists" in str(e):
            raise HTTPException(status_code=400, detail=str(e))
        raise HTTPException(status_code=500, detail="Failed to create category")

@router.get("/summary", response_model=FinancialSummary)
async def get_financial_summary():
    """Get financial summary"""
    try:
        transactions = await database.get_transactions()
        
        total_income = sum(t.amount for t in transactions if t.type == "income")
        total_expenses = sum(abs(t.amount) for t in transactions if t.type == "expense")
        net_profit = total_income - total_expenses
        total_transactions = len(transactions)
        
        return FinancialSummary(
            totalIncome=total_income,
            totalExpenses=total_expenses,
            netProfit=net_profit,
            totalTransactions=total_transactions
        )
    except Exception as e:
        logger.error(f"Error in get_financial_summary: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to calculate financial summary")

@router.get("/export/excel")
async def export_transactions():
    """Export transactions as CSV file"""
    try:
        transactions = await database.get_transactions()
        
        # Create CSV content
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write headers
        writer.writerow(['Date', 'Type', 'Amount', 'Description', 'Category', 'Created At'])
        
        # Write transaction data
        for transaction in transactions:
            writer.writerow([
                transaction.date,
                transaction.type,
                transaction.amount,
                transaction.description,
                transaction.category,
                transaction.createdAt
            ])
        
        # Get CSV content
        csv_content = output.getvalue()
        output.close()
        
        # Create filename with current date
        filename = f"balance_sheet_{datetime.now().strftime('%Y-%m-%d')}.csv"
        
        # Return as downloadable file
        return Response(
            content=csv_content,
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        logger.error(f"Error in export_transactions: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to export transactions")
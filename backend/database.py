from motor.motor_asyncio import AsyncIOMotorClient
import os
from .models import Transaction, Category, STANDARD_CATEGORIES
from typing import List, Optional
import logging

logger = logging.getLogger(__name__)

class Database:
    def __init__(self):
        self.client = None
        self.db = None
        
    async def connect(self):
        try:
            self.client = AsyncIOMotorClient(os.environ['MONGO_URL'])
            self.db = self.client[os.environ['DB_NAME']]
            
            # Initialize with standard categories if they don't exist
            await self.initialize_categories()
            
            logger.info("Database connected successfully")
        except Exception as e:
            logger.error(f"Database connection failed: {str(e)}")
            raise
    
    async def close(self):
        if self.client:
            self.client.close()
            
    async def initialize_categories(self):
        """Initialize standard categories if they don't exist"""
        try:
            # Check if categories exist
            existing_count = await self.db.categories.count_documents({})
            
            if existing_count == 0:
                # Add standard categories
                standard_categories = [
                    Category(name=cat, isCustom=False).dict() 
                    for cat in STANDARD_CATEGORIES
                ]
                await self.db.categories.insert_many(standard_categories)
                logger.info(f"Initialized {len(STANDARD_CATEGORIES)} standard categories")
                
        except Exception as e:
            logger.error(f"Error initializing categories: {str(e)}")
    
    # Transaction CRUD operations
    async def create_transaction(self, transaction: Transaction) -> Transaction:
        """Create a new transaction"""
        try:
            result = await self.db.transactions.insert_one(transaction.dict())
            if result.inserted_id:
                return transaction
            else:
                raise Exception("Failed to insert transaction")
        except Exception as e:
            logger.error(f"Error creating transaction: {str(e)}")
            raise
    
    async def get_transactions(self) -> List[Transaction]:
        """Get all transactions"""
        try:
            cursor = self.db.transactions.find({}).sort("createdAt", -1)
            transactions = await cursor.to_list(1000)
            return [Transaction(**t) for t in transactions]
        except Exception as e:
            logger.error(f"Error fetching transactions: {str(e)}")
            return []
    
    async def delete_transaction(self, transaction_id: str) -> bool:
        """Delete a transaction by ID"""
        try:
            result = await self.db.transactions.delete_one({"id": transaction_id})
            return result.deleted_count > 0
        except Exception as e:
            logger.error(f"Error deleting transaction: {str(e)}")
            return False
    
    # Category CRUD operations
    async def get_categories(self) -> List[Category]:
        """Get all categories"""
        try:
            cursor = self.db.categories.find({})
            categories = await cursor.to_list(100)
            return [Category(**c) for c in categories]
        except Exception as e:
            logger.error(f"Error fetching categories: {str(e)}")
            return []
    
    async def create_category(self, category: Category) -> Category:
        """Create a new custom category"""
        try:
            # Check if category already exists
            existing = await self.db.categories.find_one({"name": category.name})
            if existing:
                raise Exception(f"Category '{category.name}' already exists")
            
            result = await self.db.categories.insert_one(category.dict())
            if result.inserted_id:
                return category
            else:
                raise Exception("Failed to create category")
        except Exception as e:
            logger.error(f"Error creating category: {str(e)}")
            raise

# Global database instance
database = Database()
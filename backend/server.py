from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pathlib import Path
import os
import logging

# Import our modules - using absolute imports for server.py
try:
    from database import database
    from routes import router
except ImportError:
    # Fallback for relative imports
    from .database import database
    from .routes import router

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(title="Balance Sheet API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes with /api prefix
app.include_router(router, prefix="/api")

@app.on_event("startup")
async def startup_event():
    """Initialize database connection"""
    try:
        await database.connect()
        logger.info("Application startup completed successfully")
    except Exception as e:
        logger.error(f"Startup failed: {str(e)}")
        raise

@app.on_event("shutdown")
async def shutdown_event():
    """Clean up database connection"""
    try:
        await database.close()
        logger.info("Application shutdown completed successfully")
    except Exception as e:
        logger.error(f"Shutdown failed: {str(e)}")

# Health check endpoint
@app.get("/")
async def root():
    return {"message": "Balance Sheet API is running", "status": "healthy"}

@app.get("/api/")
async def api_root():
    return {"message": "Balance Sheet API v1.0", "endpoints": [
        "/api/transactions",
        "/api/categories", 
        "/api/summary",
        "/api/export/excel"
    ]}
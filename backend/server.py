from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from datetime import datetime

# Import routes
from routes import jobs, applications
from seed_data import jobs_seed_data

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Insyght API - AI Enhanced Hiring Platform"}

# Include sub-routers
jobs.set_db(db)
applications.set_db(db)
api_router.include_router(jobs.router, tags=["jobs"])
api_router.include_router(applications.router, tags=["applications"])

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db():
    # Seed initial job data if database is empty
    count = await db.jobs.count_documents({})
    if count == 0:
        logger.info("Seeding initial job data...")
        for job_data in jobs_seed_data:
            job_data['createdAt'] = datetime.utcnow()
            await db.jobs.insert_one(job_data)
        logger.info(f"Seeded {len(jobs_seed_data)} jobs successfully")
    else:
        logger.info(f"Database already has {count} jobs")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
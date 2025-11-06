from fastapi import APIRouter, HTTPException
from typing import Optional
from models import Application, ApplicationCreate
from motor.motor_asyncio import AsyncIOMotorDatabase
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# This will be set by the main app
db: Optional[AsyncIOMotorDatabase] = None

def set_db(database: AsyncIOMotorDatabase):
    global db
    db = database

@router.post("/applications")
async def submit_application(application_data: ApplicationCreate):
    try:
        # Check if job exists
        job = await db.jobs.find_one({"id": application_data.jobId})
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        # Create application
        application = Application(**application_data.dict())
        application_dict = application.dict()
        
        result = await db.applications.insert_one(application_dict)
        application_dict["_id"] = str(result.inserted_id)
        
        return {
            "application": application_dict,
            "message": "Application submitted successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error submitting application: {str(e)}")
        raise HTTPException(status_code=500, detail="Error submitting application")

@router.get("/applications/{job_id}")
async def get_applications(job_id: str):
    try:
        applications = await db.applications.find({"jobId": job_id}).to_list(length=None)
        
        for app in applications:
            app["_id"] = str(app["_id"])
        
        return {"applications": applications}
    except Exception as e:
        logger.error(f"Error fetching applications for job {job_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching applications")

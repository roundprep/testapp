from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from models import Job, JobCreate
from motor.motor_asyncio import AsyncIOMotorDatabase
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# This will be set by the main app
db: Optional[AsyncIOMotorDatabase] = None

def set_db(database: AsyncIOMotorDatabase):
    global db
    db = database

@router.get("/jobs")
async def get_jobs(
    search: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    limit: Optional[int] = Query(None)
):
    try:
        # Build query filter
        query_filter = {"status": "active"}
        
        if search:
            query_filter["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"company": {"$regex": search, "$options": "i"}}
            ]
        
        if location and location != "all":
            query_filter["location"] = location
        
        if type and type != "all":
            query_filter["type"] = type
        
        # Query database
        cursor = db.jobs.find(query_filter)
        
        if limit:
            cursor = cursor.limit(limit)
        
        jobs = await cursor.to_list(length=None)
        
        # Convert _id to string and rename id field
        for job in jobs:
            job["_id"] = str(job["_id"])
        
        return {
            "jobs": jobs,
            "total": len(jobs)
        }
    except Exception as e:
        logger.error(f"Error fetching jobs: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching jobs")

@router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    try:
        job = await db.jobs.find_one({"id": job_id})
        
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        job["_id"] = str(job["_id"])
        return {"job": job}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching job {job_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching job")

@router.post("/jobs")
async def create_job(job_data: JobCreate):
    try:
        job = Job(**job_data.dict())
        job_dict = job.dict()
        
        result = await db.jobs.insert_one(job_dict)
        job_dict["_id"] = str(result.inserted_id)
        
        return {
            "job": job_dict,
            "message": "Job created successfully"
        }
    except Exception as e:
        logger.error(f"Error creating job: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating job")

@router.get("/stats")
async def get_stats():
    try:
        active_jobs = await db.jobs.count_documents({"status": "active"})
        
        # Get unique companies
        companies = await db.jobs.distinct("company", {"status": "active"})
        total_companies = len(companies)
        
        # Get total applications
        total_applications = await db.applications.count_documents({})
        
        return {
            "activeJobs": active_jobs,
            "totalCompanies": total_companies,
            "totalApplications": total_applications
        }
    except Exception as e:
        logger.error(f"Error fetching stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching statistics")

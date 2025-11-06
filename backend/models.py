from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class Job(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    company: str
    location: str
    type: str  # Remote, Hybrid, On-site
    salary: str
    description: str
    requirements: List[str]
    posted: str
    logo: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    status: str = "active"

class JobCreate(BaseModel):
    title: str
    company: str
    location: str
    type: str
    salary: str
    description: str
    requirements: List[str]
    posted: str
    logo: str

class Application(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    jobId: str
    name: str
    email: str
    phone: str
    coverLetter: str
    appliedAt: datetime = Field(default_factory=datetime.utcnow)
    status: str = "pending"

class ApplicationCreate(BaseModel):
    jobId: str
    name: str
    email: str
    phone: str
    coverLetter: str

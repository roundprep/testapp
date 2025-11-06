# Insyght.ai API Contracts & Integration Plan

## Overview
This document outlines the API contracts between frontend and backend, and the integration strategy for the Insyght job board platform.

## Current Mock Data (to be replaced)
Located in `/app/frontend/src/mockData.js`:
- `jobs` - Array of 8 job listings
- `howItWorksSteps` - Array of 4 steps (static, will remain frontend-only)
- `features` - Array of 4 features (static, will remain frontend-only)
- `stats` - Array of 4 statistics (will be calculated from backend data)

## Backend Implementation Plan

### 1. MongoDB Models

#### Job Model
```python
{
    "_id": ObjectId,
    "title": str,
    "company": str,
    "location": str,
    "type": str,  # Remote, Hybrid, On-site
    "salary": str,
    "description": str,
    "requirements": [str],
    "posted": str,
    "logo": str,  # emoji or icon
    "createdAt": datetime,
    "status": str  # active, closed
}
```

#### Application Model
```python
{
    "_id": ObjectId,
    "jobId": str,
    "name": str,
    "email": str,
    "phone": str,
    "coverLetter": str,
    "appliedAt": datetime,
    "status": str  # pending, reviewed, accepted, rejected
}
```

### 2. API Endpoints

#### Jobs API

**GET /api/jobs**
- Description: Get all active jobs with optional filters
- Query Parameters:
  - `search` (optional): Search term for title/company
  - `location` (optional): Filter by location
  - `type` (optional): Filter by job type
- Response: `{ jobs: Job[], total: number }`

**GET /api/jobs/{job_id}**
- Description: Get a single job by ID
- Response: `{ job: Job }`

**POST /api/jobs**
- Description: Create a new job listing (for employers)
- Request Body: Job object (without _id)
- Response: `{ job: Job, message: string }`

**GET /api/stats**
- Description: Get platform statistics
- Response: 
```json
{
  "activeJobs": number,
  "totalCompanies": number,
  "totalApplications": number
}
```

#### Applications API

**POST /api/applications**
- Description: Submit a job application
- Request Body:
```json
{
  "jobId": string,
  "name": string,
  "email": string,
  "phone": string,
  "coverLetter": string
}
```
- Response: `{ application: Application, message: string }`

**GET /api/applications/{job_id}**
- Description: Get all applications for a specific job
- Response: `{ applications: Application[] }`

### 3. Frontend Integration Points

#### Files to Update:

1. **Home.jsx** (pages/Home.jsx)
   - Replace `jobs` import from mockData with API call to `/api/jobs?limit=6`
   - Replace `stats` calculation with API call to `/api/stats`
   - Keep `howItWorksSteps` and `features` from mockData (static content)

2. **Jobs.jsx** (pages/Jobs.jsx)
   - Replace `jobs` import with API call to `/api/jobs`
   - Add query parameters for search, location, and type filters
   - Implement real-time filtering with API calls

3. **JobDetail.jsx** (pages/JobDetail.jsx)
   - Replace job lookup from mockData with API call to `/api/jobs/{id}`
   - Update application submission to POST to `/api/applications`
   - Handle API response and show success/error messages

4. **Create new API service file** (frontend/src/services/api.js)
   - Centralize all API calls
   - Handle error cases
   - Use axios with REACT_APP_BACKEND_URL

## Integration Steps

1. ✅ Create MongoDB models (Job, Application)
2. ✅ Implement API endpoints with error handling
3. ✅ Seed initial job data to database
4. ✅ Create API service layer in frontend
5. ✅ Update Home.jsx to fetch jobs and stats from API
6. ✅ Update Jobs.jsx to use API with filters
7. ✅ Update JobDetail.jsx to fetch job and submit applications via API
8. ✅ Remove unused mockData imports
9. ✅ Test all flows end-to-end

## Error Handling Strategy

- Backend: Return appropriate HTTP status codes with error messages
- Frontend: Show toast notifications for errors
- Validation: Both client-side (form validation) and server-side

## Notes

- Static content (features, how it works) will remain in mockData
- Job emojis/logos will be stored as strings in the database
- Initial job data will be seeded from current mock data
- Applications are stored but no email notifications initially

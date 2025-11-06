import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Configure axios defaults
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Jobs API
export const jobsApi = {
  // Get all jobs with optional filters
  getJobs: async (params = {}) => {
    try {
      const response = await axios.get(`${API}/jobs`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching jobs:', error);
      throw error;
    }
  },

  // Get single job by ID
  getJob: async (jobId) => {
    try {
      const response = await axios.get(`${API}/jobs/${jobId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching job ${jobId}:`, error);
      throw error;
    }
  },

  // Create new job
  createJob: async (jobData) => {
    try {
      const response = await axios.post(`${API}/jobs`, jobData);
      return response.data;
    } catch (error) {
      console.error('Error creating job:', error);
      throw error;
    }
  },

  // Get platform statistics
  getStats: async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  }
};

// Applications API
export const applicationsApi = {
  // Submit job application
  submitApplication: async (applicationData) => {
    try {
      const response = await axios.post(`${API}/applications`, applicationData);
      return response.data;
    } catch (error) {
      console.error('Error submitting application:', error);
      throw error;
    }
  },

  // Get applications for a specific job
  getApplications: async (jobId) => {
    try {
      const response = await axios.get(`${API}/applications/${jobId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching applications for job ${jobId}:`, error);
      throw error;
    }
  }
};

export default {
  jobs: jobsApi,
  applications: applicationsApi
};

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { MapPin, DollarSign, Briefcase, Clock, Sparkles, CheckCircle2, ArrowLeft } from 'lucide-react';
import { jobsApi, applicationsApi } from '../services/api';
import { toast } from '../hooks/use-toast';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isApplying, setIsApplying] = useState(false);
  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [applicationData, setApplicationData] = useState({
    name: '',
    email: '',
    phone: '',
    coverLetter: ''
  });

  useEffect(() => {
    fetchJobData();
  }, [id]);

  const fetchJobData = async () => {
    try {
      setLoading(true);
      
      // Fetch job details
      const jobResponse = await jobsApi.getJob(id);
      setJob(jobResponse.job);
      
      // Fetch similar jobs
      const jobsResponse = await jobsApi.getJobs({ limit: 4 });
      setSimilarJobs(jobsResponse.jobs.filter(j => j.id !== id).slice(0, 3));
    } catch (error) {
      console.error('Error fetching job:', error);
      toast({
        title: "Error",
        description: "Failed to load job details.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Job not found</h2>
          <Button onClick={() => navigate('/jobs')}>Back to Jobs</Button>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    setApplicationData({
      ...applicationData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setIsApplying(true);
    
    try {
      await applicationsApi.submitApplication({
        jobId: id,
        ...applicationData
      });
      
      toast({
        title: "Application Submitted!",
        description: "Your application has been successfully submitted. We'll be in touch soon.",
      });
      
      setApplicationData({ name: '', email: '', phone: '', coverLetter: '' });
      setDialogOpen(false);
    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-green-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Insyght</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="/#jobs" className="text-gray-600 hover:text-green-600 transition-colors">Jobs</a>
            <a href="/#how-it-works" className="text-gray-600 hover:text-green-600 transition-colors">How It Works</a>
            <a href="/#features" className="text-gray-600 hover:text-green-600 transition-colors">Features</a>
            <Button variant="outline" className="border-green-600 text-green-600 hover:bg-green-50">Sign In</Button>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700">Get Started</Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate('/jobs')}
          className="mb-6 text-green-600 hover:text-green-700 hover:bg-green-50"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Jobs
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-green-100">
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center text-3xl">
                    {job.logo}
                  </div>
                  <Badge className="bg-green-100 text-green-700 border-green-200">{job.type}</Badge>
                </div>
                <CardTitle className="text-3xl">{job.title}</CardTitle>
                <CardDescription className="text-xl font-semibold text-gray-700">{job.company}</CardDescription>
                
                <div className="flex flex-wrap gap-4 mt-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-5 h-5" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <DollarSign className="w-5 h-5" />
                    <span>{job.salary}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-5 h-5" />
                    <span>Posted {job.posted}</span>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card className="border-green-100">
              <CardHeader>
                <CardTitle>Job Description</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-700 leading-relaxed">{job.description}</p>
                
                <div>
                  <h3 className="font-semibold text-lg mb-3">What We're Looking For:</h3>
                  <ul className="space-y-2">
                    {job.requirements.map((req, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">Why Join Us:</h3>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">Competitive salary and benefits package</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">Professional development opportunities</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">Flexible work environment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">Health and wellness benefits</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="border-green-100 sticky top-24">
              <CardHeader>
                <CardTitle>Apply for this position</CardTitle>
                <CardDescription>Submit your application in just a few clicks</CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700">
                      Apply Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>Apply for {job.title}</DialogTitle>
                      <DialogDescription>
                        Fill in your details to submit your application
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmitApplication} className="space-y-4 mt-4">
                      <div>
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          name="name"
                          value={applicationData.name}
                          onChange={handleInputChange}
                          required
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={applicationData.email}
                          onChange={handleInputChange}
                          required
                          placeholder="john@example.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          value={applicationData.phone}
                          onChange={handleInputChange}
                          required
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                      <div>
                        <Label htmlFor="coverLetter">Cover Letter</Label>
                        <Textarea
                          id="coverLetter"
                          name="coverLetter"
                          value={applicationData.coverLetter}
                          onChange={handleInputChange}
                          required
                          placeholder="Tell us why you're perfect for this role..."
                          rows={4}
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700"
                        disabled={isApplying}
                      >
                        {isApplying ? 'Submitting...' : 'Submit Application'}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <div className="mt-6 space-y-3">
                  <Button variant="outline" className="w-full border-green-600 text-green-600 hover:bg-green-50">
                    Save Job
                  </Button>
                  <Button variant="outline" className="w-full">
                    Share Job
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-100">
              <CardHeader>
                <CardTitle className="text-lg">Similar Jobs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {jobs.slice(0, 3).filter(j => j.id !== id).map((similarJob) => (
                  <div
                    key={similarJob.id}
                    className="p-3 border rounded-lg hover:border-green-300 cursor-pointer transition-colors"
                    onClick={() => navigate(`/job/${similarJob.id}`)}
                  >
                    <h4 className="font-semibold text-sm mb-1">{similarJob.title}</h4>
                    <p className="text-xs text-gray-600">{similarJob.company}</p>
                    <p className="text-xs text-gray-500 mt-1">{similarJob.location}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
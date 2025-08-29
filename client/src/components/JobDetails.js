import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Building, Calendar, FileText, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [jobId]);

  const fetchJobDetails = useCallback(async () => {
    try {
      const [jobResponse, resumesResponse] = await Promise.all([
        axios.get(`/api/jobs/${jobId}`),
        axios.get(`/api/jobs/${jobId}/resumes`)
      ]);
      
      setJob(jobResponse.data);
      setResumes(resumesResponse.data);
    } catch (error) {
      toast.error('Failed to fetch job details');
      console.error('Error fetching job details:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [jobId, navigate]);

  const updateJobStatus = async (newStatus) => {
    try {
      await axios.put(`/api/jobs/${jobId}/status`, { status: newStatus });
      setJob(prev => ({ ...prev, status: newStatus }));
      toast.success('Job status updated successfully');
    } catch (error) {
      toast.error('Failed to update job status');
    }
  };

  const updateResumeStatus = async (resumeId, newStatus) => {
    try {
      await axios.put(`/api/resumes/${resumeId}/status`, { status: newStatus });
      setResumes(prev => prev.map(r => r.id === resumeId ? { ...r, status: newStatus } : r));
      toast.success('Resume status updated successfully');
    } catch (error) {
      toast.error('Failed to update resume status');
    }
  };

  const deleteJob = async () => {
    try {
      await axios.delete(`/api/jobs/${jobId}`);
      toast.success('Job deleted successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  const deleteResume = async (resumeId) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      try {
        await axios.delete(`/api/resumes/${resumeId}`);
        setResumes(prev => prev.filter(r => r.id !== resumeId));
        toast.success('Resume deleted successfully');
      } catch (error) {
        toast.error('Failed to delete resume');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
      case 'uploaded':
        return 'text-success-600 bg-success-100';
      case 'inactive':
      case 'reviewing':
      case 'shortlisted':
      case 'interviewed':
        return 'text-warning-600 bg-warning-100';
      case 'outreach_sent':
      case 'linkedin_outreach':
        return 'text-blue-600 bg-blue-100';
      case 'rejected':
        return 'text-danger-600 bg-danger-100';
      case 'hired':
        return 'text-primary-600 bg-primary-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Job not found</p>
        <Link to="/" className="btn-primary mt-4">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
            <p className="text-gray-600 mt-1">{job.company}</p>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <Link to="/upload-resume" className="btn-primary flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>Upload Resume</span>
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="btn-danger flex items-center space-x-2"
          >
            <Trash2 className="h-5 w-5" />
            <span>Delete Job</span>
          </button>
        </div>
      </div>

      {/* Job Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Details</h2>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Building className="h-5 w-5 text-gray-400" />
                <span className="text-gray-900">{job.company}</span>
              </div>
              
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <span className="text-gray-900">{job.location}</span>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <span className="text-gray-900">
                  Posted on {new Date(job.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              {job.description && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{job.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            
            <div className="space-y-3">
              <div>
                <label className="label">Status</label>
                <select
                  value={job.status}
                  onChange={(e) => updateJobStatus(e.target.value)}
                  className="input"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              
              <div className="pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total Resumes</span>
                  <span className="font-semibold text-gray-900">{resumes.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-600">Active</span>
                  <span className="font-semibold text-success-600">
                    {resumes.filter(r => r.status === 'uploaded' || r.status === 'reviewing').length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-600">Hired</span>
                  <span className="font-semibold text-primary-600">
                    {resumes.filter(r => r.status === 'hired').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resumes Section */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Candidate Resumes</h2>
          <Link to="/upload-resume" className="btn-primary">Add Resume</Link>
        </div>
        
        {resumes.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No resumes uploaded for this job yet.</p>
            <Link to="/upload-resume" className="btn-primary">Upload First Resume</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uploaded</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {resumes.map((resume) => (
                  <tr key={resume.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link to={`/resumes/${resume.id}`} className="text-primary-600 hover:text-primary-900 font-medium">
                        {resume.candidateName}
                      </Link>
                      {resume.candidateEmail && (
                        <p className="text-sm text-gray-500">{resume.candidateEmail}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={resume.status}
                        onChange={(e) => updateResumeStatus(resume.id, e.target.value)}
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(resume.status)}`}
                      >
                        <option value="uploaded">Uploaded</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="interviewed">Interviewed</option>
                        <option value="outreach_sent">Outreach Sent</option>
                        <option value="linkedin_outreach">LinkedIn Outreach</option>
                        <option value="hired">Hired</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(resume.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => deleteResume(resume.id)}
                        className="text-danger-600 hover:text-danger-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Job</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this job? This will also delete all associated resumes and cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={deleteJob}
                className="btn-danger"
              >
                Delete Job
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;

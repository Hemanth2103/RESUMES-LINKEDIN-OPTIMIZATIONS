import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, User, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const ResumeUpload = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [formData, setFormData] = useState({
    candidateName: '',
    candidateEmail: ''
  });
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get('/api/jobs');
      setJobs(response.data.filter(job => job.status === 'active'));
    } catch (error) {
      toast.error('Failed to fetch jobs');
      console.error('Error fetching jobs:', error);
    }
  };

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setUploadedFile(acceptedFiles[0]);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc']
    },
    multiple: false
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const removeFile = () => {
    setUploadedFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedJobId) {
      toast.error('Please select a job');
      return;
    }

    if (!uploadedFile) {
      toast.error('Please upload a resume file');
      return;
    }

    if (!formData.candidateName.trim()) {
      toast.error('Please enter candidate name');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('resume', uploadedFile);
      formDataToSend.append('jobId', selectedJobId);
      formDataToSend.append('candidateName', formData.candidateName);
      formDataToSend.append('candidateEmail', formData.candidateEmail);

      await axios.post('/api/upload-resume', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Resume uploaded successfully!');
      navigate('/');
    } catch (error) {
      console.error('Error uploading resume:', error);
      toast.error(error.response?.data?.error || 'Failed to upload resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upload Resume</h1>
        <p className="text-gray-600 mt-2">Upload a candidate's resume for a specific job position</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Job Selection */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Job Position</h2>
          
          {jobs.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No active jobs available.</p>
              <button
                type="button"
                onClick={() => navigate('/upload-job')}
                className="btn-primary"
              >
                Create a Job First
              </button>
            </div>
          ) : (
            <div>
              <label htmlFor="jobSelect" className="label">Job Position *</label>
              <select
                id="jobSelect"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="input"
                required
              >
                <option value="">Select a job position</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} - {job.company} ({job.location})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Candidate Details */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Candidate Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="candidateName" className="label">Candidate Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  id="candidateName"
                  name="candidateName"
                  value={formData.candidateName}
                  onChange={handleInputChange}
                  className="input pl-10"
                  placeholder="e.g., John Doe"
                  required
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="candidateEmail" className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  id="candidateEmail"
                  name="candidateEmail"
                  value={formData.candidateEmail}
                  onChange={handleInputChange}
                  className="input pl-10"
                  placeholder="e.g., john@example.com"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Resume Upload */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Resume File</h2>
          
          {!uploadedFile ? (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-200 ${
                isDragActive
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-gray-300 hover:border-primary-400 hover:bg-primary-50'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              {isDragActive ? (
                <p className="text-primary-600 font-medium">Drop the resume here...</p>
              ) : (
                <div>
                  <p className="text-gray-600 font-medium mb-2">
                    Drag & drop a resume file here
                  </p>
                  <p className="text-gray-500 text-sm">
                    or click to browse files
                  </p>
                  <p className="text-gray-400 text-xs mt-2">
                    Supports PDF and Word documents
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="h-8 w-8 text-primary-600" />
                  <div>
                    <p className="font-medium text-gray-900">{uploadedFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedJobId || !uploadedFile || loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <CheckCircle className="h-5 w-5" />
                <span>Upload Resume</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResumeUpload;

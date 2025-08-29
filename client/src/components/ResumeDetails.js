import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, User, Mail, Calendar, Briefcase, Plus, MessageSquare, Download, Trash2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import OutreachManager from './OutreachManager';

const ResumeDetails = () => {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [showOptimizationDetails, setShowOptimizationDetails] = useState(false);

  useEffect(() => {
    fetchResumeDetails();
  }, [resumeId]);

  const fetchResumeDetails = useCallback(async () => {
    try {
      const resumeResponse = await axios.get(`/api/resumes/${resumeId}`);
      const jobResponse = await axios.get(`/api/jobs/${resumeResponse.data.jobId}`);
      
      setResume(resumeResponse.data);
      setJob(jobResponse.data);
    } catch (error) {
      toast.error('Failed to fetch resume details');
      console.error('Error fetching resume details:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [resumeId, navigate]);

  const updateResumeStatus = async (newStatus) => {
    try {
      await axios.put(`/api/resumes/${resumeId}/status`, { status: newStatus });
      setResume(prev => ({ ...prev, status: newStatus }));
      toast.success('Resume status updated successfully');
    } catch (error) {
      toast.error('Failed to update resume status');
    }
  };

  const generateScreeningQuestions = async () => {
    setGeneratingQuestions(true);
    try {
      const response = await axios.post(`/api/resumes/${resumeId}/generate-questions`);
      setResume(prev => ({ ...prev, screeningQuestions: response.data.questions }));
      toast.success('Screening questions generated successfully');
    } catch (error) {
      toast.error('Failed to generate screening questions');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const deleteResume = async () => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      try {
        await axios.delete(`/api/resumes/${resumeId}`);
        toast.success('Resume deleted successfully');
        navigate('/');
      } catch (error) {
        toast.error('Failed to delete resume');
      }
    }
  };

  const optimizeResume = async () => {
    setOptimizing(true);
    try {
      const response = await axios.post(`/api/resumes/${resumeId}/optimize`);
      setResume(prev => ({ ...prev, ...response.data.optimization }));
      toast.success('Resume optimized successfully!');
    } catch (error) {
      toast.error('Failed to optimize resume');
    } finally {
      setOptimizing(false);
    }
  };



  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!resume || !job) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Resume not found</p>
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
            <h1 className="text-3xl font-bold text-gray-900">{resume.candidateName}</h1>
            <p className="text-gray-600 mt-1">Resume for {job.title}</p>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={generateScreeningQuestions}
            disabled={generatingQuestions}
            className="btn-secondary flex items-center space-x-2 disabled:opacity-50"
          >
            <MessageSquare className="h-5 w-5" />
            <span>
              {generatingQuestions ? 'Generating...' : 'Generate Questions'}
            </span>
          </button>
          <button
            onClick={deleteResume}
            className="btn-danger flex items-center space-x-2"
          >
            <Trash2 className="h-5 w-5" />
            <span>Delete Resume</span>
          </button>
        </div>
      </div>

      {/* Resume Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Candidate Information</h2>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <span className="text-gray-900">{resume.candidateName}</span>
              </div>
              
              {resume.candidateEmail && (
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-900">{resume.candidateEmail}</span>
                </div>
              )}
              
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <span className="text-gray-900">
                  Uploaded on {new Date(resume.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex items-center space-x-3">
                <Briefcase className="h-5 w-5 text-gray-400" />
                <Link to={`/jobs/${job.id}`} className="text-primary-600 hover:text-primary-900">
                  {job.title} - {job.company}
                </Link>
              </div>
            </div>
          </div>

          {/* Resume File */}
          <div className="card mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resume File</h3>
            
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="h-8 w-8 text-primary-600" />
                  <div>
                    <p className="font-medium text-gray-900">{resume.originalFile}</p>
                    <p className="text-sm text-gray-500">Original Resume</p>
                  </div>
                </div>
                                 <div className="flex space-x-2">
                   <button 
                     onClick={() => window.open(`/api/resumes/${resume.id}/download?format=original`, '_blank')}
                     className="btn-secondary flex items-center space-x-2"
                   >
                     <Download className="h-4 w-4" />
                     <span>Download</span>
                   </button>
                   <div className="relative group">
                     <button className="btn-secondary flex items-center space-x-2">
                       <span>Format</span>
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                       </svg>
                     </button>
                     <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                       <div className="py-1">
                         <button
                           onClick={() => window.open(`/api/resumes/${resume.id}/download?format=pdf`, '_blank')}
                           className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                         >
                           Download as PDF
                         </button>
                         <button
                           onClick={() => window.open(`/api/resumes/${resume.id}/download?format=docx`, '_blank')}
                           className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                         >
                           Download as Word
                         </button>
                         <button
                           onClick={() => window.open(`/api/resumes/${resume.id}/download?format=txt`, '_blank')}
                           className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                         >
                           Download as Text
                         </button>
                       </div>
                     </div>
                   </div>
                 </div>
              </div>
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
                  value={resume.status}
                  onChange={(e) => updateResumeStatus(e.target.value)}
                  className="input"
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
              </div>
              
              <div className="pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Score</span>
                  <span className="font-semibold text-gray-900">{resume.score || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-600">Questions</span>
                  <span className="font-semibold text-primary-600">
                    {resume.screeningQuestions?.length || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Screening Questions */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Screening Questions</h2>
          <button
            onClick={generateScreeningQuestions}
            disabled={generatingQuestions}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50"
          >
            <Plus className="h-5 w-5" />
            <span>
              {generatingQuestions ? 'Generating...' : 'Generate Questions'}
            </span>
          </button>
        </div>
        
        {!resume.screeningQuestions || resume.screeningQuestions.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No screening questions generated yet.</p>
            <button
              onClick={generateScreeningQuestions}
              disabled={generatingQuestions}
              className="btn-primary disabled:opacity-50"
            >
              {generatingQuestions ? 'Generating...' : 'Generate Questions'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {resume.screeningQuestions.map((question, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex items-start space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </span>
                  <p className="text-gray-900">{question}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Outreach Management */}
      <OutreachManager 
        resume={resume} 
        job={job} 
        onOutreachUpdate={(updatedResume) => setResume(updatedResume)}
      />

      {/* AI Optimization Status */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">AI Optimization</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <FileText className="h-6 w-6 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">Resume Parsing</p>
                <p className="text-sm text-gray-500">Extract key information from resume</p>
              </div>
            </div>
            <span className="text-success-600 font-medium">Completed</span>
          </div>
          
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <MessageSquare className="h-6 w-6 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">Screening Questions</p>
                <p className="text-sm text-gray-500">Generate relevant questions based on JD and resume</p>
              </div>
            </div>
            <span className={`font-medium ${
              resume.screeningQuestions?.length > 0 ? 'text-success-600' : 'text-warning-600'
            }`}>
              {resume.screeningQuestions?.length > 0 ? 'Generated' : 'Pending'}
            </span>
          </div>
          
                     <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
             <div className="flex items-center space-x-3">
               <CheckCircle className="h-6 w-6 text-gray-400" />
               <div>
                 <p className="font-medium text-gray-900">Resume Optimization</p>
                 <p className="text-sm text-gray-500">AI-powered resume enhancement based on JD</p>
               </div>
             </div>
             <div className="flex items-center space-x-3">
               {resume.optimization ? (
                 <>
                   <span className="text-success-600 font-medium">Completed</span>
                   <button
                     onClick={() => setShowOptimizationDetails(true)}
                     className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                   >
                     View Details
                   </button>
                 </>
               ) : (
                 <button
                   onClick={optimizeResume}
                   disabled={optimizing}
                   className="btn-primary text-sm disabled:opacity-50"
                 >
                   {optimizing ? 'Optimizing...' : 'Optimize Now'}
                 </button>
               )}
             </div>
           </div>
                 </div>
       </div>

       {/* Optimization Details Modal */}
       {showOptimizationDetails && resume.optimization && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
           <div className="bg-white rounded-lg p-6 max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-4">
               <h3 className="text-lg font-semibold text-gray-900">Resume Optimization Results</h3>
               <button
                 onClick={() => setShowOptimizationDetails(false)}
                 className="text-gray-400 hover:text-gray-600"
               >
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                 </svg>
               </button>
             </div>
             
             <div className="space-y-4">
               <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                 <span className="text-green-800 font-medium">Optimization Score</span>
                 <span className="text-2xl font-bold text-green-600">{resume.optimization.score}/100</span>
               </div>
               
               <div>
                 <h4 className="font-medium text-gray-900 mb-2">Optimization Suggestions</h4>
                 <ul className="space-y-2">
                   {resume.optimization.suggestions.map((suggestion, index) => (
                     <li key={index} className="flex items-start space-x-2">
                       <span className="text-primary-600 mt-1">•</span>
                       <span className="text-gray-700">{suggestion}</span>
                     </li>
                   ))}
                 </ul>
               </div>
               
               <div>
                 <h4 className="font-medium text-gray-900 mb-2">Optimized Content Preview</h4>
                 <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                   <p className="text-gray-700">{resume.optimization.optimizedContent}</p>
                 </div>
               </div>
               
               <div className="text-sm text-gray-500">
                 Last optimized: {new Date(resume.optimization.lastOptimized).toLocaleString()}
               </div>
             </div>
           </div>
         </div>
       )}
     </div>
   );
 };

export default ResumeDetails;

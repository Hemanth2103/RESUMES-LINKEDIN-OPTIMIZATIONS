import React, { useState } from 'react';
import { Mail, Linkedin, Copy, CheckCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const OutreachManager = ({ resume, job, onOutreachUpdate }) => {
  const [activeTab, setActiveTab] = useState('email');
  const [emailForm, setEmailForm] = useState({
    recruiterEmail: '',
    recruiterName: ''
  });
  const [linkedinForm, setLinkedinForm] = useState({
    contactName: '',
    contactRole: '',
    contactCompany: ''
  });
  const [generatedContent, setGeneratedContent] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!emailForm.recruiterEmail || !emailForm.recruiterName) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`/api/resumes/${resume.id}/generate-recruiter-email`, emailForm);
      setGeneratedContent(response.data.emailTemplate);
      onOutreachUpdate(response.data.resume);
      toast.success('Email template generated successfully!');
    } catch (error) {
      toast.error('Failed to generate email template');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkedinSubmit = async (e) => {
    e.preventDefault();
    if (!linkedinForm.contactName || !linkedinForm.contactRole || !linkedinForm.contactCompany) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`/api/resumes/${resume.id}/generate-linkedin-message`, linkedinForm);
      setGeneratedContent(response.data.linkedinMessage);
      onOutreachUpdate(response.data.resume);
      toast.success('LinkedIn message generated successfully!');
    } catch (error) {
      toast.error('Failed to generate LinkedIn message');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getOutreachStatus = () => {
    if (resume.status === 'outreach_sent') {
      return {
        type: 'email',
        date: resume.outreachDate,
        contact: resume.recruiterName
      };
    } else if (resume.status === 'linkedin_outreach') {
      return {
        type: 'linkedin',
        date: resume.linkedinOutreachDate,
        contact: resume.contactName
      };
    }
    return null;
  };

  const outreachStatus = getOutreachStatus();

  return (
    <div className="card">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Outreach Management</h2>
      
      {/* Outreach Status */}
      {outreachStatus && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="font-medium text-green-800">
              {outreachStatus.type === 'email' ? 'Recruiter Email Sent' : 'LinkedIn Outreach Sent'}
            </span>
          </div>
          <p className="text-sm text-green-600 mt-1">
            Contact: {outreachStatus.contact} • Date: {new Date(outreachStatus.date).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('email')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'email'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Mail className="h-4 w-4 inline mr-2" />
          Recruiter Email
        </button>
        <button
          onClick={() => setActiveTab('linkedin')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'linkedin'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Linkedin className="h-4 w-4 inline mr-2" />
          LinkedIn Referral
        </button>
      </div>

      {/* Email Tab */}
      {activeTab === 'email' && (
        <div>
          <form onSubmit={handleEmailSubmit} className="space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Recruiter Name *</label>
                <input
                  type="text"
                  value={emailForm.recruiterName}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, recruiterName: e.target.value }))}
                  className="input"
                  placeholder="e.g., John Smith"
                  required
                />
              </div>
              <div>
                <label className="label">Recruiter Email *</label>
                <input
                  type="email"
                  value={emailForm.recruiterEmail}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, recruiterEmail: e.target.value }))}
                  className="input"
                  placeholder="e.g., john.smith@company.com"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Generate Email Template</span>
                </>
              )}
            </button>
          </form>

          {/* Generated Email Template */}
          {generatedContent && (
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Generated Email Template</h3>
                <button
                  onClick={() => copyToClipboard(generatedContent.body)}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy Body</span>
                </button>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Subject:</label>
                  <p className="text-gray-900 font-medium">{generatedContent.subject}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email Body:</label>
                  <div className="mt-2 p-3 bg-white border border-gray-200 rounded-md">
                    <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">{generatedContent.body}</pre>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LinkedIn Tab */}
      {activeTab === 'linkedin' && (
        <div>
          <form onSubmit={handleLinkedinSubmit} className="space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Contact Name *</label>
                <input
                  type="text"
                  value={linkedinForm.contactName}
                  onChange={(e) => setLinkedinForm(prev => ({ ...prev, contactName: e.target.value }))}
                  className="input"
                  placeholder="e.g., Sarah Johnson"
                  required
                />
              </div>
              <div>
                <label className="label">Contact Role *</label>
                <input
                  type="text"
                  value={linkedinForm.contactRole}
                  onChange={(e) => setLinkedinForm(prev => ({ ...prev, contactRole: e.target.value }))}
                  className="input"
                  placeholder="e.g., Senior Recruiter"
                  required
                />
              </div>
            </div>
            <div>
              <label className="label">Company *</label>
              <input
                type="text"
                value={linkedinForm.contactCompany}
                onChange={(e) => setLinkedinForm(prev => ({ ...prev, contactCompany: e.target.value }))}
                className="input"
                placeholder="e.g., Tech Corp"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Generate LinkedIn Message</span>
                </>
              )}
            </button>
          </form>

                     {/* Generated LinkedIn Message */}
           {generatedContent && (
             <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-semibold text-gray-900">Generated LinkedIn Message</h3>
                 <button
                   onClick={() => copyToClipboard(generatedContent)}
                   className="btn-secondary flex items-center space-x-2"
                 >
                   <Copy className="h-4 w-4" />
                   <span>Copy Message</span>
                 </button>
               </div>
               
               <div className="p-3 bg-white border border-gray-200 rounded-md">
                 <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">{generatedContent.body || generatedContent}</pre>
                 <div className="mt-3 pt-3 border-t border-gray-200">
                   <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-600">Character Count:</span>
                     <span className={`font-medium ${
                       (generatedContent.body || generatedContent).length <= 200 ? 'text-success-600' : 'text-warning-600'
                     }`}>
                       {(generatedContent.body || generatedContent).length}/200
                     </span>
                   </div>
                   {(generatedContent.body || generatedContent).length > 200 && (
                     <p className="text-xs text-warning-600 mt-1">
                       ⚠️ LinkedIn connection notes should be under 200 characters
                     </p>
                   )}
                 </div>
               </div>
             </div>
           )}
        </div>
      )}

      {/* Tips Section */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">💡 Outreach Tips</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Personalize the message with specific details about the candidate and role</li>
          <li>• Follow up within 3-5 business days if you don't receive a response</li>
          <li>• Keep the message concise and professional</li>
          <li>• Include clear next steps and contact information</li>
        </ul>
      </div>
    </div>
  );
};

export default OutreachManager;

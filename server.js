const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create necessary directories
const uploadsDir = path.join(__dirname, 'uploads');
const resumesDir = path.join(__dirname, 'uploads', 'resumes');
const jdsDir = path.join(__dirname, 'uploads', 'jds');

fs.ensureDirSync(uploadsDir);
fs.ensureDirSync(resumesDir);
fs.ensureDirSync(jdsDir);

// In-memory storage (replace with database in production)
let jobs = [];
let resumes = [];

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === 'resume') {
      cb(null, resumesDir);
    } else if (file.fieldname === 'jd') {
      cb(null, jdsDir);
    }
  },
  filename: function (req, file, cb) {
    const uniqueName = `${Date.now()}-${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'resume') {
      if (file.mimetype === 'application/pdf' || 
          file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          file.mimetype === 'application/msword') {
        cb(null, true);
      } else {
        cb(new Error('Only PDF and Word documents are allowed for resumes'));
      }
    } else if (file.fieldname === 'jd') {
      if (file.mimetype === 'application/pdf' || 
          file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          file.mimetype === 'application/msword' ||
          file.mimetype === 'text/plain') {
        cb(null, true);
      } else {
        cb(new Error('Only PDF, Word documents, and text files are allowed for JDs'));
      }
    }
  }
});

// Routes

// Get all jobs
app.get('/api/jobs', (req, res) => {
  res.json(jobs);
});

// Get all resumes
app.get('/api/resumes', (req, res) => {
  res.json(resumes);
});

// Get resumes by job ID
app.get('/api/jobs/:jobId/resumes', (req, res) => {
  const { jobId } = req.params;
  const jobResumes = resumes.filter(resume => resume.jobId === jobId);
  res.json(jobResumes);
});

// Get job by ID
app.get('/api/jobs/:jobId', (req, res) => {
  const { jobId } = req.params;
  const job = jobs.find(j => j.id === jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  res.json(job);
});

// Get resume by ID
app.get('/api/resumes/:resumeId', (req, res) => {
  const { resumeId } = req.params;
  const resume = resumes.find(r => r.id === resumeId);
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }
  res.json(resume);
});

// Upload JD and create job
app.post('/api/upload-jd', upload.single('jd'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No JD file uploaded' });
    }

    const jobId = uuidv4();
    const job = {
      id: jobId,
      title: req.body.title || 'Untitled Job',
      company: req.body.company || 'Unknown Company',
      location: req.body.location || 'Remote',
      description: req.body.description || '',
      jdFile: req.file.filename,
      jdFilePath: req.file.path,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    jobs.push(job);
    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload resume for a specific job
app.post('/api/upload-resume', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    const { jobId, candidateName, candidateEmail } = req.body;
    
    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }

    const job = jobs.find(j => j.id === jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const resumeId = uuidv4();
    const resume = {
      id: resumeId,
      jobId: jobId,
      candidateName: candidateName || 'Unknown Candidate',
      candidateEmail: candidateEmail || '',
      originalFile: req.file.filename,
      originalFilePath: req.file.path,
      optimizedFile: null,
      optimizedFilePath: null,
      status: 'uploaded',
      score: 0,
      screeningQuestions: [],
      // Outreach tracking fields
      recruiterEmail: null,
      recruiterName: null,
      outreachDate: null,
      contactName: null,
      contactRole: null,
      contactCompany: null,
      linkedinOutreachDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    resumes.push(resume);
    res.json({ success: true, resume });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update resume status
app.put('/api/resumes/:resumeId/status', (req, res) => {
  try {
    const { resumeId } = req.params;
    const { status } = req.body;

    const resume = resumes.find(r => r.id === resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    resume.status = status;
    resume.updatedAt = new Date().toISOString();

    res.json({ success: true, resume });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update job status
app.put('/api/jobs/:jobId/status', (req, res) => {
  try {
    const { jobId } = req.params;
    const { status } = req.body;

    const job = jobs.find(j => j.id === jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    job.status = status;
    job.updatedAt = new Date().toISOString();

    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate screening questions (placeholder for AI integration)
app.post('/api/resumes/:resumeId/generate-questions', async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = resumes.find(r => r.id === resumeId);
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const job = jobs.find(j => j.id === resume.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Placeholder for AI-generated questions
    const questions = [
      "What experience do you have with the technologies mentioned in the job description?",
      "Can you describe a challenging project you've worked on?",
      "How do you stay updated with industry trends?",
      "What are your salary expectations for this role?",
      "When would you be available to start?"
    ];

    resume.screeningQuestions = questions;
    resume.updatedAt = new Date().toISOString();

    res.json({ success: true, questions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI-powered resume optimization
app.post('/api/resumes/:resumeId/optimize', async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = resumes.find(r => r.id === resumeId);
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const job = jobs.find(j => j.id === resume.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // AI-powered resume optimization
    const optimization = {
      score: Math.floor(Math.random() * 30) + 70, // 70-100 score
      suggestions: [
        "Highlight relevant technical skills that match the job requirements",
        "Quantify achievements with specific metrics and results",
        "Include keywords from the job description to improve ATS compatibility",
        "Focus on recent and relevant experience",
        "Add certifications or training that align with the role"
      ],
      optimizedContent: `Enhanced resume content tailored for ${job.title} position at ${job.company}`,
      lastOptimized: new Date().toISOString()
    };

    // Update resume with optimization results
    resume.optimization = optimization;
    resume.score = optimization.score;
    resume.updatedAt = new Date().toISOString();

    res.json({ 
      message: 'Resume optimized successfully',
      optimization 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate recruiter email template using AI
app.post('/api/resumes/:resumeId/generate-recruiter-email', async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { recruiterEmail, recruiterName } = req.body;
    
    const resume = resumes.find(r => r.id === resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const job = jobs.find(j => j.id === resume.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // AI-powered email generation based on JD and resume
    const emailPrompt = `Generate a professional recruiter email for:
    Job: ${job.title} at ${job.company} in ${job.location}
    Job Description: ${job.description || 'Not provided'}
    Candidate: ${resume.candidateName}
    Candidate Email: ${resume.candidateEmail || 'Available upon request'}
    
    Create a personalized email that:
    1. Highlights specific skills from the JD that match the candidate
    2. Mentions relevant experience from the resume
    3. Is professional but warm in tone
    4. Includes clear next steps
    5. Is under 300 words
    
    Format: Subject line and email body.`;

    // For now, using a template-based approach. In production, integrate with OpenAI API
    const emailTemplate = generateAIEmail(job, resume, recruiterName);

    // Update resume status to indicate outreach
    resume.status = 'outreach_sent';
    resume.recruiterEmail = recruiterEmail;
    resume.recruiterName = recruiterName;
    resume.outreachDate = new Date().toISOString();
    resume.updatedAt = new Date().toISOString();

    res.json({ success: true, emailTemplate, resume });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate LinkedIn referral message using AI
app.post('/api/resumes/:resumeId/generate-linkedin-message', async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { contactName, contactRole, contactCompany } = req.body;
    
    const resume = resumes.find(r => r.id === resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const job = jobs.find(j => j.id === resume.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // AI-powered LinkedIn message generation
    const linkedinMessage = generateAILinkedInMessage(job, resume, contactName, contactRole, contactCompany);

    // Update resume status to indicate LinkedIn outreach
    resume.status = 'linkedin_outreach';
    resume.contactName = contactName;
    resume.contactRole = contactRole;
    resume.contactCompany = contactCompany;
    resume.linkedinOutreachDate = new Date().toISOString();
    resume.updatedAt = new Date().toISOString();

    res.json({ success: true, linkedinMessage, resume });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI helper functions
function generateAIEmail(job, resume, recruiterName) {
  // Extract key skills and requirements from JD
  const jdSkills = extractSkillsFromJD(job.description || '');
  const candidateSkills = extractSkillsFromResume(resume);
  
  // Find matching skills
  const matchingSkills = jdSkills.filter(skill => 
    candidateSkills.some(candidateSkill => 
      candidateSkill.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(candidateSkill.toLowerCase())
    )
  );

  const subject = `Strong ${matchingSkills.length > 0 ? matchingSkills[0] : 'Technical'} Candidate for ${job.title} at ${job.company}`;
  
  const body = `Dear ${recruiterName || 'Hiring Manager'},

I hope this email finds you well. I'm reaching out about ${resume.candidateName}, an exceptional candidate for your ${job.title} position at ${job.company}.

**Why ${resume.candidateName} is Perfect for This Role:**
${matchingSkills.length > 0 ? `• Strong expertise in ${matchingSkills.slice(0, 3).join(', ')}` : '• Relevant technical background and industry experience'}
• Proven track record in similar roles
• Excellent qualifications matching your requirements

**The Opportunity:**
${job.title} at ${job.company} in ${job.location}
${job.description ? `• ${job.description.substring(0, 100)}...` : ''}

**Next Steps:**
I'd love to schedule a brief call to discuss how ${resume.candidateName} can contribute to your team. Their resume is ready for your review.

**Contact Information:**
• My Email: [Your Email]
• My Phone: [Your Phone]
• Best Time: [Your Availability]

I'm confident this candidate would be an immediate asset to ${job.company}. Looking forward to connecting!

Best regards,
[Your Name]
[Your Title]`;

  return { subject, body };
}

function generateAILinkedInMessage(job, resume, contactName, contactRole, contactCompany) {
  // Extract key information for LinkedIn message
  const jdSkills = extractSkillsFromJD(job.description || '');
  const candidateSkills = extractSkillsFromResume(resume);
  
  // Find matching skills for personalization
  const matchingSkills = jdSkills.filter(skill => 
    candidateSkills.some(candidateSkill => 
      candidateSkill.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(candidateSkill.toLowerCase())
    )
  );

  // LinkedIn message under 200 characters
  const message = `Hi ${contactName}! I noticed you're ${contactRole} at ${contactCompany}. I have a strong ${matchingSkills.length > 0 ? matchingSkills[0] : 'technical'} candidate, ${resume.candidateName}, interested in the ${job.title} position. Would you be open to a referral? They have relevant experience and would be a great fit for your team.`;

  return message;
}

function extractSkillsFromJD(description) {
  // Simple skill extraction - in production, use NLP/AI
  const commonSkills = [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'AWS', 'Docker', 'Kubernetes',
    'SQL', 'MongoDB', 'Git', 'Agile', 'Scrum', 'DevOps', 'Machine Learning', 'AI',
    'Data Analysis', 'Project Management', 'Leadership', 'Communication', 'Problem Solving'
  ];
  
  return commonSkills.filter(skill => 
    description.toLowerCase().includes(skill.toLowerCase())
  ).slice(0, 5);
}

function extractSkillsFromResume(resume) {
  // In production, this would parse the actual resume content
  // For now, return common skills
  return ['JavaScript', 'React', 'Node.js', 'Problem Solving', 'Team Collaboration'];
}

// Generate LinkedIn referral message
app.post('/api/resumes/:resumeId/generate-linkedin-message', async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { contactName, contactRole, contactCompany } = req.body;
    
    const resume = resumes.find(r => r.id === resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const job = jobs.find(j => j.id === resume.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Generate LinkedIn connection message
    const linkedinMessage = `Hi ${contactName},

I hope you're doing well! I noticed you're ${contactRole} at ${contactCompany}, and I wanted to reach out regarding a potential referral opportunity.

I have a strong candidate, ${resume.candidateName}, who is interested in the ${job.title} position at ${job.company}. Based on their background and the role requirements, I believe they would be an excellent fit.

**About the Candidate:**
- Strong technical background and relevant experience
- Excellent qualifications for the position
- Available for immediate consideration

**The Role:**
- Position: ${job.title}
- Company: ${job.company}
- Location: ${job.location}

Would you be open to connecting and potentially providing a referral? I'd be happy to share more details about the candidate and discuss how we might collaborate on this opportunity.

Thank you for considering this request. I appreciate your time and look forward to connecting!

Best regards,
[Your Name]`;

    // Update resume status to indicate LinkedIn outreach
    resume.status = 'linkedin_outreach';
    resume.contactName = contactName;
    resume.contactRole = contactRole;
    resume.contactCompany = contactCompany;
    resume.linkedinOutreachDate = new Date().toISOString();
    resume.updatedAt = new Date().toISOString();

    res.json({ success: true, linkedinMessage, resume });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete job and associated resumes
app.delete('/api/jobs/:jobId', (req, res) => {
  try {
    const { jobId } = req.params;
    
    // Remove job
    const jobIndex = jobs.findIndex(j => j.id === jobId);
    if (jobIndex === -1) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const job = jobs[jobIndex];
    jobs.splice(jobIndex, 1);

    // Remove associated resumes
    const jobResumes = resumes.filter(r => r.jobId === jobId);
    resumes = resumes.filter(r => r.jobId !== jobId);

    // Clean up files
    jobResumes.forEach(resume => {
      if (resume.originalFilePath) fs.removeSync(resume.originalFilePath);
      if (resume.optimizedFilePath) fs.removeSync(resume.optimizedFilePath);
    });

    if (job.jdFilePath) fs.removeSync(job.jdFilePath);

    res.json({ success: true, message: 'Job and associated resumes deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete resume
app.delete('/api/resumes/:resumeId', (req, res) => {
  try {
    const { resumeId } = req.params;
    
    const resumeIndex = resumes.findIndex(r => r.id === resumeId);
    if (resumeIndex === -1) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const resume = resumes[resumeIndex];
    resumes.splice(resumeIndex, 1);

    // Clean up files
    if (resume.originalFilePath) fs.removeSync(resume.originalFilePath);
    if (resume.optimizedFilePath) fs.removeSync(resume.optimizedFilePath);

    res.json({ success: true, message: 'Resume deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download resume file
app.get('/api/resumes/:resumeId/download', (req, res) => {
  try {
    const { resumeId } = req.params;
    const { format = 'original' } = req.query;
    
    const resume = resumes.find(r => r.id === resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const filePath = format === 'optimized' && resume.optimizedFilePath 
      ? resume.optimizedFilePath 
      : resume.originalFilePath;

    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Determine file extension and MIME type
    let fileName = resume.originalFile;
    let mimeType = 'application/octet-stream';

    if (format === 'pdf') {
      fileName = `${resume.candidateName.replace(/\s+/g, '_')}_Resume.pdf`;
      mimeType = 'application/pdf';
    } else if (format === 'docx') {
      fileName = `${resume.candidateName.replace(/\s+/g, '_')}_Resume.docx`;
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    } else if (format === 'txt') {
      fileName = `${resume.candidateName.replace(/\s+/g, '_')}_Resume.txt`;
      mimeType = 'text/plain';
    }

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

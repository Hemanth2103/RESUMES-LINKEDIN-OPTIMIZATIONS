# Resume Optimizer Platform

A comprehensive AI-powered resume optimization and job tracking platform that helps recruiters and HR professionals manage job postings, parse resumes, and optimize candidate applications using artificial intelligence.

## 🚀 Features

### Core Functionality
- **Job Description Management**: Upload and manage job descriptions with detailed metadata
- **Resume Upload & Parsing**: Support for PDF and Word document uploads with AI-powered parsing
- **AI-Powered Optimization**: Automatically enhance resumes based on job requirements
- **Screening Questions**: Generate relevant interview questions based on JD and resume analysis
- **Recruiter Outreach**: Generate personalized email templates for recruiters and hiring managers
- **LinkedIn Referrals**: Create professional connection messages for referral opportunities
- **Status Tracking**: Comprehensive workflow management for applications including outreach tracking
- **Dashboard Analytics**: Real-time insights into job postings, candidate pipelines, and outreach activities

### Technical Features
- **File Processing**: Support for PDF, DOC, DOCX, and TXT files
- **Responsive Design**: Modern, mobile-friendly UI built with React and Tailwind CSS
- **Real-time Updates**: Live status updates and notifications
- **File Management**: Secure file storage with automatic cleanup
- **API-First Architecture**: RESTful backend with comprehensive endpoints

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **Multer** for file uploads
- **PDF-parse** and **Mammoth** for document processing
- **UUID** for unique identifiers
- **CORS** enabled for cross-origin requests

### Frontend
- **React 18** with functional components and hooks
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API communication
- **React Dropzone** for file uploads
- **React Hot Toast** for notifications
- **Lucide React** for icons

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- Modern web browser

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd resume-optimizer-platform
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration
```bash
# Copy the example environment file
cp env.example .env

# Edit .env with your configuration
# Add your OpenAI API key if you want to use AI features
```

### 4. Start the Application
```bash
# Start the backend server (from root directory)
npm run dev

# In a new terminal, start the frontend (from root directory)
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📁 Project Structure

```
resume-optimizer-platform/
├── server.js                 # Main Express server
├── package.json             # Backend dependencies
├── env.example             # Environment configuration template
├── uploads/                # File storage directory
│   ├── resumes/           # Resume files
│   └── jds/              # Job description files
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── App.js         # Main app component
│   │   └── index.js       # Entry point
│   ├── public/            # Static assets
│   └── package.json       # Frontend dependencies
└── README.md              # This file
```

## 🔧 API Endpoints

### Jobs
- `GET /api/jobs` - Get all jobs
- `POST /api/upload-jd` - Upload job description
- `PUT /api/jobs/:id/status` - Update job status
- `DELETE /api/jobs/:id` - Delete job

### Resumes
- `GET /api/resumes` - Get all resumes
- `POST /api/upload-resume` - Upload resume
- `GET /api/jobs/:id/resumes` - Get resumes for a specific job
- `PUT /api/resumes/:id/status` - Update resume status
- `POST /api/resumes/:id/generate-questions` - Generate screening questions
- `POST /api/resumes/:id/generate-recruiter-email` - Generate recruiter email template
- `POST /api/resumes/:id/generate-linkedin-message` - Generate LinkedIn referral message
- `POST /api/resumes/:id/optimize` - AI-powered resume optimization
- `DELETE /api/resumes/:id` - Delete resume

## 💡 Usage Guide

### 1. Create a Job Posting
1. Navigate to "Upload JD" from the dashboard
2. Fill in job details (title, company, location, description)
3. Upload job description file (PDF, Word, or text)
4. Submit to create the job posting

### 2. Upload Candidate Resumes
1. Go to "Upload Resume" from the dashboard
2. Select the target job position
3. Enter candidate information
4. Upload resume file (PDF or Word)
5. Submit to add candidate to the pipeline

### 3. Manage Applications
1. View all jobs and resumes on the dashboard
2. Update application statuses as candidates progress
3. Generate AI-powered screening questions
4. Track candidate progress through the hiring pipeline

### 4. AI Features
- **Resume Parsing**: Automatically extract key information from resumes
- **Screening Questions**: Generate relevant interview questions
- **Resume Optimization**: AI-powered resume enhancement based on job requirements

### 5. Outreach Management
- **Recruiter Emails**: Generate personalized email templates for recruiters
- **LinkedIn Messages**: Create professional referral messages
- **Status Tracking**: Monitor outreach activities and responses
- **Template Library**: Access to professional email and message templates

## 🔮 Future Enhancements

- **Advanced AI Integration**: OpenAI GPT for resume optimization
- **Database Integration**: PostgreSQL/MongoDB for persistent storage
- **User Authentication**: Multi-user support with role-based access
- **Email Notifications**: Automated status updates and reminders
- **Analytics Dashboard**: Advanced reporting and insights
- **Bulk Operations**: Mass upload and processing capabilities
- **API Rate Limiting**: Enhanced security and performance
- **File Compression**: Optimized storage and transfer

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill process using port 5000
   lsof -ti:5000 | xargs kill -9
   ```

2. **File Upload Errors**
   - Ensure file size is under 10MB
   - Check file format (PDF, DOC, DOCX, TXT)
   - Verify upload directory permissions

3. **Frontend Build Issues**
   ```bash
   cd client
   rm -rf node_modules package-lock.json
   npm install
   ```

### Development Tips

- Use `npm run dev` for backend development with auto-reload
- Frontend changes auto-reload in development mode
- Check browser console for frontend errors
- Monitor server logs for backend issues

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section above
- Review the API documentation

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by the need for efficient recruitment workflows
- Designed for scalability and maintainability

---

## 📊 Status Types

### Job Statuses
- **Active**: Job is currently accepting applications
- **Inactive**: Job is temporarily paused
- **Closed**: Job is no longer accepting applications

### Resume Statuses
- **Uploaded**: Resume has been uploaded and is pending review
- **Reviewing**: Resume is currently being reviewed
- **Shortlisted**: Candidate has been shortlisted for the position
- **Interviewed**: Candidate has completed interviews
- **Outreach Sent**: Recruiter outreach email has been sent
- **LinkedIn Outreach**: LinkedIn referral message has been sent
- **Hired**: Candidate has been hired for the position
- **Rejected**: Candidate has been rejected for the position

---

**Note**: This is a development version. For production use, consider implementing proper security measures, database integration, and user authentication.

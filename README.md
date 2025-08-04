# MeetingMaster

A comprehensive web-based platform for managing meeting minutes efficiently. Upload meeting recordings, generate AI-powered meeting minutes, and organize them in a project-based structure.

## Features

- 🔐 **User Authentication**: Secure registration, login, and password recovery
- 📁 **Project Management**: Create and manage projects to organize meetings
- 🎵 **Meeting Upload**: Upload audio/video recordings (MP3, WAV, MP4, AVI, MOV)
- 🤖 **AI Processing**: Automatic generation of meeting minutes, summaries, and action items
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🔒 **Secure**: Role-based access control and data encryption

## Tech Stack

### Frontend
- React 18
- React Router v6
- Tailwind CSS
- Lucide React (icons)
- Axios (API calls)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer (file uploads)
- bcrypt (password hashing)

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

### 1. Clone the repository
\`\`\`bash
git clone <repository-url>
cd MeetingMaster
\`\`\`

### 2. Backend Setup
\`\`\`bash
cd server
npm install
\`\`\`

Create a \`.env\` file in the server directory:
\`\`\`bash
cp .env.example .env
\`\`\`

Edit the \`.env\` file with your configuration:
\`\`\`env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/meetingmaster
JWT_SECRET=your-super-secret-jwt-key
CLIENT_URL=http://localhost:3000
\`\`\`

### 3. Frontend Setup
\`\`\`bash
cd ../client
npm install
\`\`\`

Create a \`.env\` file in the client directory:
\`\`\`bash
cp .env.example .env
\`\`\`

## Running the Application

### Development Mode

1. **Start the backend server:**
\`\`\`bash
cd server
npm run dev
\`\`\`

2. **Start the frontend development server:**
\`\`\`bash
cd client
npm start
\`\`\`

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

### Production Mode

1. **Build the frontend:**
\`\`\`bash
cd client
npm run build
\`\`\`

2. **Start the backend server:**
\`\`\`bash
cd server
npm start
\`\`\`

## API Endpoints

### Authentication
- POST \`/api/auth/register\` - User registration
- POST \`/api/auth/login\` - User login
- POST \`/api/auth/forgot-password\` - Request password reset
- POST \`/api/auth/reset-password\` - Reset password
- GET \`/api/auth/me\` - Get current user (protected)

### Projects
- GET \`/api/projects/:userId\` - Get user's projects (protected)
- POST \`/api/projects\` - Create new project (protected)
- GET \`/api/projects/single/:id\` - Get single project (protected)
- PUT \`/api/projects/:id\` - Update project (protected)
- DELETE \`/api/projects/:id\` - Delete project (protected)

### Meetings
- GET \`/api/meetings/:projectId\` - Get project meetings (protected)
- POST \`/api/meetings\` - Create meeting manually (protected)
- POST \`/api/meetings/upload\` - Upload meeting recording (protected)
- GET \`/api/meetings/single/:id\` - Get single meeting (protected)
- PUT \`/api/meetings/:id\` - Update meeting (protected)
- DELETE \`/api/meetings/:id\` - Delete meeting (protected)

## File Upload Specifications

- **Supported formats**: MP3, WAV, MP4, AVI, MOV
- **Maximum file size**: 100MB
- **Storage**: Local filesystem (configurable for cloud storage)

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- File type validation
- CORS protection
- Request size limits

## AI Integration

Currently uses simulated AI processing. To integrate with real AI services:

1. **OpenAI Integration**: Add your OpenAI API key to the environment variables
2. **Speech-to-Text**: Implement actual speech recognition service
3. **Text Processing**: Use NLP services for summarization and action item extraction

## Deployment

### Using Docker

1. **Build and run with Docker Compose:**
\`\`\`bash
docker-compose up --build
\`\`\`

### Manual Deployment

1. **Deploy to cloud platforms**: AWS, DigitalOcean, Heroku, etc.
2. **Database**: Use MongoDB Atlas for cloud database
3. **File Storage**: Configure AWS S3 or similar for file storage
4. **Environment**: Set production environment variables

## Contributing

1. Fork the repository
2. Create a feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@meetingmaster.com or create an issue in the repository.

## Roadmap

- [ ] Real-time collaboration
- [ ] Calendar integration
- [ ] Advanced AI features
- [ ] Mobile app
- [ ] Integration with popular meeting platforms
- [ ] Advanced analytics and reporting

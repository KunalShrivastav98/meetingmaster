import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { projectAPI, meetingAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  Calendar, 
  Upload, 
  Mic, 
  Edit,
  Trash2,
  Plus 
} from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && id) {
      fetchProjectDetails();
      fetchMeetings();
    }
  }, [user, id]);

  const fetchProjectDetails = async () => {
    try {
      const response = await projectAPI.getProject(id);
      setProject(response.data);
    } catch (err) {
      setError('Failed to load project details');
      console.error('Error fetching project:', err);
    }
  };

  const fetchMeetings = async () => {
    try {
      const response = await meetingAPI.getMeetings(id);
      setMeetings(response.data);
    } catch (err) {
      console.error('Error fetching meetings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMeeting = async (meetingId) => {
    if (!window.confirm('Are you sure you want to delete this meeting?')) {
      return;
    }

    try {
      await meetingAPI.deleteMeeting(meetingId);
      setMeetings(meetings.filter(meeting => meeting._id !== meetingId));
    } catch (err) {
      setError('Failed to delete meeting');
    }
  };

  const downloadMOM = async (meetingId, title) => {
    try {
      // This would be implemented to generate and download PDF
      alert('MOM download feature will be implemented soon!');
    } catch (err) {
      setError('Failed to download MOM');
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Project not found</h2>
            <button
              onClick={() => navigate('/projects')}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Projects
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Header */}
          <div className="bg-white shadow rounded-lg mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <button
                    onClick={() => navigate('/projects')}
                    className="mr-4 p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                </div>
                <div className="flex space-x-3">
                  <Link
                    to={`/upload?project=${id}`}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Meeting
                  </Link>
                  <Link
                    to={`/record?project=${id}`}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Record Meeting
                  </Link>
                </div>
              </div>
            </div>
            
            <div className="px-6 py-4">
              <p className="text-gray-600 mb-4">{project.description || 'No description provided'}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-900">Client:</span>
                  <p className="text-gray-600">{project.clientName}</p>
                  <p className="text-gray-600">{project.clientEmail}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-900">Team Members:</span>
                  {project.teamMembers && project.teamMembers.length > 0 ? (
                    project.teamMembers.map((member, index) => (
                      <p key={index} className="text-gray-600">{member.name} ({member.email})</p>
                    ))
                  ) : (
                    <p className="text-gray-600">No team members added</p>
                  )}
                </div>
                <div>
                  <span className="font-medium text-gray-900">Created:</span>
                  <p className="text-gray-600">{new Date(project.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Meetings Section */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">
                  Meetings ({meetings.length})
                </h2>
              </div>
            </div>

            {meetings.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No meetings</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by uploading or recording your first meeting.
                </p>
                <div className="mt-6 flex justify-center space-x-3">
                  <Link
                    to={`/upload?project=${id}`}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Meeting
                  </Link>
                  <Link
                    to={`/record?project=${id}`}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Record Meeting
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {meetings.map((meeting) => (
                  <div key={meeting._id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-medium text-gray-900">
                            {meeting.title || 'Untitled Meeting'}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              meeting.status === 'completed' 
                                ? 'bg-green-100 text-green-800'
                                : meeting.status === 'processing'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {meeting.status || 'unknown'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(meeting.createdAt).toLocaleDateString()}
                          </div>
                          {meeting.attachments && meeting.attachments.length > 0 && (
                            <div className="flex items-center">
                              <FileText className="w-4 h-4 mr-1" />
                              {meeting.attachments.length} attachment(s)
                            </div>
                          )}
                        </div>
                        
                        {meeting.summary && (
                          <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                            {meeting.summary}
                          </p>
                        )}
                      </div>
                      
                      <div className="ml-4 flex items-center space-x-2">
                        <button
                          onClick={() => downloadMOM(meeting._id, meeting.title)}
                          className="p-2 text-gray-400 hover:text-primary-600 rounded-md hover:bg-gray-100"
                          title="Download MOM"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/meeting/${meeting._id}`}
                          className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
                          title="View Details"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteMeeting(meeting._id)}
                          className="p-2 text-gray-400 hover:text-red-600 rounded-md hover:bg-gray-100"
                          title="Delete Meeting"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProjectDetails;

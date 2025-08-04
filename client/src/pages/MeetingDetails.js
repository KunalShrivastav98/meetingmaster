import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { meetingAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Users, 
  FileText, 
  CheckSquare, 
  Edit, 
  Trash2,
  Download,
  Play
} from 'lucide-react';

import { toast } from 'react-toastify';

const MeetingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    summary: '',
    actionItems: []
  });

  const [sendingMOM, setSendingMOM] = useState(false);
  const [sendMOMSuccess, setSendMOMSuccess] = useState(null);
  const [sendMOMError, setSendMOMError] = useState(null);

  useEffect(() => {
    fetchMeetingDetails();
  }, [id]);

  const fetchMeetingDetails = async () => {
    try {
      const response = await meetingAPI.getMeeting(id);
      setMeeting(response.data);
      setEditForm({
        title: response.data.title || '',
        summary: response.data.summary || '',
        actionItems: response.data.actionItems || []
      });
    } catch (err) {
      setError('Failed to load meeting details');
      console.error('Error fetching meeting:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await meetingAPI.updateMeeting(id, editForm);
      setMeeting({ ...meeting, ...editForm });
      setIsEditing(false);
    } catch (err) {
      setError('Failed to update meeting');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this meeting?')) {
      try {
        await meetingAPI.deleteMeeting(id);
        navigate('/projects');
      } catch (err) {
        setError('Failed to delete meeting');
      }
    }
  };

  const handlePlayRecording = () => {
    if (meeting?.recordingUrl) {
      // Open the recording in a new tab
      window.open(meeting.recordingUrl, '_blank');
    }
  };

  const handleDownloadRecording = () => {
    if (meeting?.recordingUrl) {
      // Create a temporary link to download the file
      const link = document.createElement('a');
      link.href = meeting.recordingUrl;
      link.download = `${meeting.title || 'meeting'}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleDownloadMOM = () => {
    if (meeting?.summary) {
      // Create a text file with the MOM content
      const momContent = `Minutes of Meeting\n\n${meeting.summary}`;
      const blob = new Blob([momContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${meeting.title || 'meeting'}_MOM.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  // Function to clean up MoM display by removing asterisks and formatting
  const cleanMOMDisplay = (text) => {
    if (!text) return 'No summary available';
    
    return text
      .replace(/\*\*/g, '') // Remove double asterisks
      .replace(/\*/g, '')   // Remove single asterisks
      .replace(/\[([^\]]+)\]/g, '$1') // Remove square brackets but keep content
      .trim();
  };

  // Send MOM via Email handler
  const handleSendMOM = async () => {
    setSendingMOM(true);
    setSendMOMSuccess(null);
    setSendMOMError(null);
    try {
      await meetingAPI.sendMOM(id);
      setSendMOMSuccess('MOM sent to all project members!');
      toast.success('MOM sent to all project members!');
    } catch (err) {
      setSendMOMError(err.message || 'Failed to send MOM email.');
      toast.error(err.message || 'Failed to send MOM email.');
    } finally {
      setSendingMOM(false);
    }
  };

  // Function to format MoM sections with proper styling
  const formatMOMContent = (text) => {
    if (!text) return 'No summary available';
    
    const cleanedText = cleanMOMDisplay(text);
    
    // Split into sections and format
    const sections = cleanedText.split('\n\n');
    
    return sections.map((section, index) => {
      const lines = section.split('\n');
      const title = lines[0];
      const content = lines.slice(1);
      
      return (
        <div key={index} className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
          <div className="text-gray-700 space-y-1">
            {content.map((line, lineIndex) => {
              if (line.trim().startsWith('-')) {
                return (
                  <div key={lineIndex} className="flex items-start ml-4">
                    <span className="text-gray-400 mr-2">•</span>
                    <span>{line.trim().substring(1).trim()}</span>
                  </div>
                );
              } else if (line.trim() === '---') {
                return <hr key={lineIndex} className="my-4 border-gray-200" />;
              } else if (line.trim()) {
                return <p key={lineIndex}>{line}</p>;
              }
              return null;
            })}
          </div>
        </div>
      );
    });
  };

  const handleAddActionItem = () => {
    setEditForm({
      ...editForm,
      actionItems: [...editForm.actionItems, '']
    });
  };

  const handleActionItemChange = (index, value) => {
    const newActionItems = [...editForm.actionItems];
    newActionItems[index] = value;
    setEditForm({
      ...editForm,
      actionItems: newActionItems
    });
  };

  const handleRemoveActionItem = (index) => {
    const newActionItems = editForm.actionItems.filter((_, i) => i !== index);
    setEditForm({
      ...editForm,
      actionItems: newActionItems
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">Error</h3>
            <p className="text-gray-600">{error}</p>
            <button
              onClick={() => navigate('/projects')}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Projects
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/projects')}
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </button>
          
          <div className="flex justify-between items-start">
            <div>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="text-3xl font-bold text-gray-900 border-b-2 border-primary-500 focus:outline-none bg-transparent"
                />
              ) : (
                <h1 className="text-3xl font-bold text-gray-900">{meeting?.title}</h1>
              )}
              
              <div className="flex items-center space-x-6 mt-2 text-sm text-gray-500">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {new Date(meeting?.createdAt).toLocaleDateString()}
                </div>
                {meeting?.duration && (
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {meeting.duration} minutes
                  </div>
                )}
                {meeting?.participants?.length > 0 && (
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {meeting.participants.length} participants
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex space-x-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleEdit}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Meeting Content */}
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Meeting Summary
            </h2>
            {isEditing ? (
              <textarea
                value={editForm.summary}
                onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                rows={6}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter meeting summary..."
              />
            ) : (
              <div className="prose max-w-none">
                {formatMOMContent(meeting?.summary)}
              </div>
            )}
          </div>

          {/* Action Items */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <CheckSquare className="w-5 h-5 mr-2" />
                Action Items
              </h2>
              {isEditing && (
                <button
                  onClick={handleAddActionItem}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  + Add Item
                </button>
              )}
            </div>
            
            {isEditing ? (
              <div className="space-y-3">
                {editForm.actionItems.map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleActionItemChange(index, e.target.value)}
                      className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Enter action item..."
                    />
                    <button
                      onClick={() => handleRemoveActionItem(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="space-y-2">
                {meeting?.actionItems?.length > 0 ? (
                  meeting.actionItems.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckSquare className="w-4 h-4 mr-2 mt-0.5 text-gray-400" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">No action items recorded</li>
                )}
              </ul>
            )}
          </div>

          {/* Transcript */}
          {meeting?.transcript && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Transcript
              </h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap text-sm">
                  {meeting.transcript}
                </p>
              </div>
            </div>
          )}

          {/* Participants */}
          {meeting?.participants?.length > 0 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Participants
              </h2>
              <div className="flex flex-wrap gap-2">
                {meeting.participants.map((participant, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                  >
                    {participant}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Attachments */}
          {meeting?.attachments?.length > 0 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Attachments ({meeting.attachments.length})
              </h2>
              <div className="space-y-3">
                {meeting.attachments.map((attachment, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{attachment.fileName}</h3>
                        <p className="text-sm text-gray-500">
                          Size: {(attachment.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        {attachment.description && (
                          <p className="text-sm text-gray-700 mt-2">
                            <strong>Description:</strong> {attachment.description}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => window.open(attachment.path, '_blank')}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recording */}
          {meeting?.recordingUrl && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Play className="w-5 h-5 mr-2" />
                Recording
              </h2>
              <div className="flex items-center space-x-4">
                <button 
                  onClick={handlePlayRecording}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Play Recording
                </button>
                <button 
                  onClick={handleDownloadRecording}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </button>
                <button 
                  onClick={handleDownloadMOM}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download MOM
                </button>
                <button
                  onClick={handleSendMOM}
                  disabled={sendingMOM}
                  className={`inline-flex items-center px-4 py-2 border border-primary-600 text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 ${sendingMOM ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  {sendingMOM ? (
                    <>
                      <svg className="animate-spin h-4 w-4 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path></svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      <svg className="h-4 w-4 mr-2 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 12H8m0 0l4-4m-4 4l4 4" /></svg>
                      Send MOM via Email
                    </>
                  )}
                </button>
                {sendMOMSuccess && (
                  <span className="ml-3 text-green-600 text-sm font-medium">{sendMOMSuccess}</span>
                )}
                {sendMOMError && (
                  <span className="ml-3 text-red-600 text-sm font-medium">{sendMOMError}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeetingDetails;

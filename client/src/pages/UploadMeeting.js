import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { projectAPI, meetingAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import { Upload, FileAudio, FileVideo, CheckCircle, AlertCircle, Loader, X, Image, FileText, Plus } from 'lucide-react';

const UploadMeeting = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [file, setFile] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (user && user._id) {
      fetchProjects();
    }
  }, [user]);

  useEffect(() => {
    // Pre-select project if coming from project details page
    const urlParams = new URLSearchParams(location.search);
    const projectParam = urlParams.get('project');
    if (projectParam) {
      setSelectedProject(projectParam);
    }
  }, [location]);

  const fetchProjects = async () => {
    if (!user || !user._id) {
      console.error('User not loaded yet');
      return;
    }
    
    try {
      const response = await projectAPI.getProjects(user._id);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setError('Failed to load projects');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'video/mp4', 'video/avi', 'video/mov'];
    const maxSize = 100 * 1024 * 1024; // 100MB

    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please upload an audio or video file (MP3, WAV, MP4, AVI, MOV)');
      return;
    }

    if (selectedFile.size > maxSize) {
      setError('File size must be less than 100MB');
      return;
    }

    setFile(selectedFile);
    setError('');
    
    // Auto-generate meeting title if not provided
    if (!meetingTitle) {
      const timestamp = new Date().toLocaleDateString();
      setMeetingTitle(`Meeting - ${timestamp}`);
    }
  };

  // Handle attachment files (images, PDFs, documents)
  const handleAttachmentSelect = (selectedFiles) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 10 * 1024 * 1024; // 10MB per attachment
    const maxAttachments = 10;

    if (attachments.length >= maxAttachments) {
      setError(`Maximum ${maxAttachments} attachments allowed`);
      return;
    }

    Array.from(selectedFiles).forEach(file => {
      if (!allowedTypes.includes(file.type)) {
        setError('Attachments must be images (JPG, PNG, GIF), PDFs, or documents (TXT, DOC, DOCX)');
        return;
      }

      if (file.size > maxSize) {
        setError('Each attachment must be less than 10MB');
        return;
      }

      if (attachments.length < maxAttachments) {
        const newAttachment = {
          id: Date.now() + Math.random(),
          file: file,
          name: file.name,
          size: file.size,
          type: file.type.startsWith('image/') ? 'image' : file.type === 'application/pdf' ? 'pdf' : 'document'
        };
        setAttachments(prev => [...prev, newAttachment]);
      }
    });
    setError('');
  };

  const removeAttachment = (attachmentId) => {
    setAttachments(prev => prev.filter(att => att.id !== attachmentId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const simulateProgress = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + Math.random() * 10;
      });
    }, 500);
    return interval;
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!selectedProject || !file || !meetingTitle) {
      setError('Please fill in all required fields and select a file');
      return;
    }

    setUploading(true);
    setError('');
    
    const progressInterval = simulateProgress();

    try {
      // Create FormData for file upload with attachments
      const formData = new FormData();
      formData.append('recording', file);
      formData.append('projectId', selectedProject);
      formData.append('title', meetingTitle);

      // Add attachments to FormData
      attachments.forEach(attachment => {
        formData.append('attachments', attachment.file);
      });

      // Upload the file and attachments
      const response = await meetingAPI.uploadRecording(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      setUploading(false);
      setProcessing(true);

      // Simulate AI processing time (enhanced processing takes longer)
      setTimeout(() => {
        setProcessing(false);
        setUploadComplete(true);
        
        // Reset form after success
        setTimeout(() => {
          setFile(null);
          setMeetingTitle('');
          setSelectedProject('');
          setUploadComplete(false);
          setUploadProgress(0);
        }, 3000);
      }, 3000);

    } catch (error) {
      clearInterval(progressInterval);
      setUploading(false);
      setUploadProgress(0);
      setError(error.response?.data?.error || 'Upload failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Upload Meeting Recording
              </h1>
              <p className="text-gray-600 mb-8">
                Upload your meeting recording and let our AI generate comprehensive minutes automatically.
              </p>

              {uploadComplete ? (
                <div className="text-center py-12">
                  <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Upload Successful!
                  </h3>
                  <p className="text-gray-600">
                    Your meeting recording has been processed and minutes have been generated.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleUpload} className="space-y-6">
                  {/* Project Selection */}
                  <div>
                    <label htmlFor="project" className="block text-sm font-medium text-gray-700">
                      Select Project *
                    </label>
                    <select
                      id="project"
                      required
                      value={selectedProject}
                      onChange={(e) => setSelectedProject(e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="">Choose a project...</option>
                      {projects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Meeting Title */}
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                      Meeting Title *
                    </label>
                    <input
                      type="text"
                      id="title"
                      required
                      value={meetingTitle}
                      onChange={(e) => setMeetingTitle(e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Enter meeting title"
                    />
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meeting Recording *
                    </label>
                    
                    {!file ? (
                      <div
                        className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md transition-colors ${
                          dragActive 
                            ? 'border-primary-500 bg-primary-50' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                      >
                        <div className="space-y-1 text-center">
                          <Upload className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="flex text-sm text-gray-600">
                            <label
                              htmlFor="file-upload"
                              className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500"
                            >
                              <span>Upload a file</span>
                              <input
                                id="file-upload"
                                name="file-upload"
                                type="file"
                                className="sr-only"
                                accept="audio/*,video/*"
                                onChange={handleFileInputChange}
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            Audio or video files up to 100MB (MP3, WAV, MP4, AVI, MOV)
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-gray-300 rounded-md p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            {file.type.startsWith('audio/') ? (
                              <FileAudio className="h-8 w-8 text-green-500 mr-3" />
                            ) : (
                              <FileVideo className="h-8 w-8 text-blue-500 mr-3" />
                            )}
                            <div>
                              <p className="text-sm font-medium text-gray-900">{file.name}</p>
                              <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFile(null)}
                            className="text-red-500 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                        
                        {(uploading || processing) && (
                          <div className="mt-4">
                            <div className="flex justify-between text-sm mb-1">
                              <span>{uploading ? 'Uploading...' : 'Processing with AI...'}</span>
                              <span>{uploading ? `${Math.round(uploadProgress)}%` : 'Please wait'}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all duration-300 ${
                                  processing ? 'bg-yellow-500' : 'bg-primary-600'
                                }`}
                                style={{ width: uploading ? `${uploadProgress}%` : '50%' }}
                              />
                            </div>
                            {processing && (
                              <div className="flex items-center mt-2 text-sm text-gray-600">
                                <Loader className="animate-spin h-4 w-4 mr-2" />
                                Generating meeting minutes...
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Attachments Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meeting Attachments (Optional)
                    </label>
                    <p className="text-sm text-gray-500 mb-3">
                      Upload images, PDFs, or documents discussed in the meeting. AI will analyze them and include insights in your MOM.
                    </p>
                    
                    {/* Attachment Upload */}
                    <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center hover:border-gray-400 transition-colors">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          multiple
                          accept="image/*,.pdf,.txt,.doc,.docx"
                          onChange={(e) => handleAttachmentSelect(e.target.files)}
                          className="hidden"
                        />
                        <div className="flex flex-col items-center">
                          <Plus className="h-8 w-8 text-gray-400 mb-2" />
                          <span className="text-sm text-gray-600">
                            Click to add attachments or drag and drop
                          </span>
                          <span className="text-xs text-gray-500 mt-1">
                            Images, PDFs, Documents (Max 10MB each, 10 files total)
                          </span>
                        </div>
                      </label>
                    </div>

                    {/* Display Selected Attachments */}
                    {attachments.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <h4 className="text-sm font-medium text-gray-700">Selected Attachments:</h4>
                        {attachments.map((attachment) => (
                          <div key={attachment.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                            <div className="flex items-center">
                              {attachment.type === 'image' && <Image className="h-5 w-5 text-blue-500 mr-2" />}
                              {attachment.type === 'pdf' && <FileText className="h-5 w-5 text-red-500 mr-2" />}
                              {attachment.type === 'document' && <FileText className="h-5 w-5 text-green-500 mr-2" />}
                              <div>
                                <p className="text-sm font-medium text-gray-900">{attachment.name}</p>
                                <p className="text-xs text-gray-500">{formatFileSize(attachment.size)}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeAttachment(attachment.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                        <p className="text-xs text-gray-500">
                          {attachments.length}/10 attachments • These will be analyzed by AI and included in your MOM
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                      <div className="flex">
                        <AlertCircle className="h-5 w-5 text-red-400" />
                        <div className="ml-3">
                          <p className="text-sm text-red-800">{error}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!file || !selectedProject || !meetingTitle || uploading || processing}
                      className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploading ? (
                        <>
                          <Loader className="animate-spin h-4 w-4 mr-2" />
                          Uploading...
                        </>
                      ) : processing ? (
                        <>
                          <Loader className="animate-spin h-4 w-4 mr-2" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Upload & Process
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadMeeting;

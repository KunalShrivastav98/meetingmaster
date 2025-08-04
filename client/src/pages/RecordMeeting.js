import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectAPI, meetingAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import { 
  Mic, 
  Square, 
  Play, 
  Pause, 
  Download, 
  Upload,
  Clock,
  AlertCircle
} from 'lucide-react';

const RecordMeeting = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    if (user && user._id) {
      fetchProjects();
    }
    return () => {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [user]);

  const fetchProjects = async () => {
    if (!user || !user._id) {
      console.error('User not loaded yet');
      return;
    }
    
    try {
      const response = await projectAPI.getProjects(user._id);
      setProjects(response.data);
    } catch (error) {
      setError('Failed to load projects');
    }
  };

  const startRecording = async () => {
    try {
      setError('');
      
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      streamRef.current = stream;
      chunksRef.current = [];

      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;

      // Handle data available
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      // Handle recording stop
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        
        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      };

      // Start recording
      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);

      // Start timer
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      // Auto-generate meeting title if not provided
      if (!meetingTitle) {
        const timestamp = new Date().toLocaleString();
        setMeetingTitle(`Live Recording - ${timestamp}`);
      }

    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Failed to access microphone. Please check permissions.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        intervalRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
        setIsPaused(false);
      } else {
        mediaRecorderRef.current.pause();
        clearInterval(intervalRef.current);
        setIsPaused(true);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      clearInterval(intervalRef.current);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const downloadRecording = () => {
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${meetingTitle.replace(/[^a-z0-9]/gi, '_')}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const uploadRecording = async () => {
    if (!audioBlob || !selectedProject || !meetingTitle) {
      setError('Please select a project and provide a meeting title');
      return;
    }

    setUploading(true);
    setError('');

    try {
      // Convert blob to file
      const file = new File([audioBlob], `${meetingTitle}.webm`, {
        type: 'audio/webm',
        lastModified: Date.now()
      });

      // Create FormData
      const formData = new FormData();
      formData.append('recording', file);
      formData.append('projectId', selectedProject);
      formData.append('title', meetingTitle);

      // Upload
      await meetingAPI.uploadRecording(formData);
      
      // Reset form
      setAudioBlob(null);
      setRecordingTime(0);
      setMeetingTitle('');
      setSelectedProject('');
      
      alert('Recording uploaded successfully! AI processing has started.');
    } catch (err) {
      setError('Failed to upload recording. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const resetRecording = () => {
    setAudioBlob(null);
    setRecordingTime(0);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-2xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Record Meeting
              </h1>
              <p className="text-gray-600 mb-8">
                Record your meeting directly in the browser and get AI-generated minutes.
              </p>

              {/* Project Selection */}
              <div className="mb-6">
                <label htmlFor="project" className="block text-sm font-medium text-gray-700 mb-2">
                  Select Project *
                </label>
                <select
                  id="project"
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  disabled={isRecording}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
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
              <div className="mb-6">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Title *
                </label>
                <input
                  type="text"
                  id="title"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  disabled={isRecording}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
                  placeholder="Enter meeting title"
                />
              </div>

              {/* Recording Interface */}
              <div className="text-center mb-6">
                <div className="bg-gray-50 rounded-lg p-8 mb-4">
                  <div className="flex justify-center items-center mb-4">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
                      isRecording 
                        ? isPaused 
                          ? 'bg-yellow-100 text-yellow-600' 
                          : 'bg-red-100 text-red-600 animate-pulse'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      <Mic className="w-12 h-12" />
                    </div>
                  </div>
                  
                  <div className="text-2xl font-mono font-bold text-gray-900 mb-4">
                    {formatTime(recordingTime)}
                  </div>
                  
                  <div className="flex justify-center space-x-4">
                    {!isRecording && !audioBlob && (
                      <button
                        onClick={startRecording}
                        disabled={!selectedProject || !meetingTitle}
                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Mic className="w-5 h-5 mr-2" />
                        Start Recording
                      </button>
                    )}
                    
                    {isRecording && (
                      <>
                        <button
                          onClick={pauseRecording}
                          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          {isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
                          {isPaused ? 'Resume' : 'Pause'}
                        </button>
                        
                        <button
                          onClick={stopRecording}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          <Square className="w-4 h-4 mr-2" />
                          Stop
                        </button>
                      </>
                    )}
                    
                    {audioBlob && (
                      <>
                        <button
                          onClick={downloadRecording}
                          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </button>
                        
                        <button
                          onClick={uploadRecording}
                          disabled={uploading}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          {uploading ? 'Uploading...' : 'Upload & Process'}
                        </button>
                        
                        <button
                          onClick={resetRecording}
                          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                        >
                          Reset
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                {isRecording && (
                  <div className="text-sm text-gray-600 flex items-center justify-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Recording in progress... {isPaused && '(Paused)'}
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                  <div className="flex">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <p className="text-sm text-red-800">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <h3 className="text-sm font-medium text-blue-900 mb-2">Recording Tips:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Make sure you have a good microphone connection</li>
                  <li>• Speak clearly and avoid background noise</li>
                  <li>• You can pause and resume recording as needed</li>
                  <li>• The recording will be processed with AI after upload</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordMeeting;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { projectAPI, meetingAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { FolderOpen, FileText, Upload, Calendar, BarChart3, Plus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalMeetings: 0,
    recentMeetings: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user._id) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user || !user._id) {
      console.error('User not loaded yet');
      return;
    }
    
    try {
      // Get projects
      const projectsResponse = await projectAPI.getProjects(user._id);
      const projects = projectsResponse.data;
      
      // Get meetings for all projects
      let allMeetings = [];
      for (const project of projects) {
        try {
          const meetingsResponse = await meetingAPI.getMeetings(project._id);
          allMeetings = [...allMeetings, ...meetingsResponse.data];
        } catch (err) {
          console.error('Error fetching meetings for project:', project._id, err);
          // Continue with other projects even if one fails
        }
      }

      // Sort meetings by creation date and get recent ones
      const recentMeetings = allMeetings
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setStats({
        totalProjects: projects.length,
        totalMeetings: allMeetings.length,
        recentMeetings
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set default stats on error
      setStats({
        totalProjects: 0,
        totalMeetings: 0,
        recentMeetings: []
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="xlarge" text="Loading dashboard..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.email}!
              </h1>
              <p className="mt-2 text-gray-600">
                Here's an overview of your meeting management activities.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Projects Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FolderOpen className="h-8 w-8 text-primary-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Projects
                      </dt>
                      <dd className="text-3xl font-bold text-gray-900">
                        {stats.totalProjects}
                      </dd>
                    </dl>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    to="/projects"
                    className="text-sm font-medium text-primary-600 hover:text-primary-500"
                  >
                    View all projects →
                  </Link>
                </div>
              </div>
            </div>

            {/* Meetings Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FileText className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Meetings
                      </dt>
                      <dd className="text-3xl font-bold text-gray-900">
                        {stats.totalMeetings}
                      </dd>
                    </dl>
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-sm text-gray-500">
                    Across all projects
                  </span>
                </div>
              </div>
            </div>

            {/* Upload Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Upload className="h-8 w-8 text-orange-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Quick Actions
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Upload Meeting
                      </dd>
                    </dl>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    to="/upload"
                    className="text-sm font-medium text-primary-600 hover:text-primary-500"
                  >
                    Upload new recording →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/projects"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Project
                </Link>
                <Link
                  to="/upload"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Meeting Recording
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Meetings */}
        {stats.recentMeetings.length > 0 && (
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Recent Meetings
                </h3>
                <div className="space-y-4">
                  {stats.recentMeetings.map((meeting, index) => (
                    <div key={meeting._id || index} className="flex items-center justify-between border-b border-gray-200 pb-4 last:border-b-0">
                      <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {meeting.title || 'Untitled Meeting'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(meeting.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Processed
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

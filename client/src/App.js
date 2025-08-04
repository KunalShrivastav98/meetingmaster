import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import UploadMeeting from './pages/UploadMeeting';
import RecordMeeting from './pages/RecordMeeting';
import CalendarPage from './pages/CalendarPage';
import MeetingDetails from './pages/MeetingDetails';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path='/' element={<Login />} />
            <Route path='/register' element={<Register />} />
            <Route path='/forgot-password' element={<ForgotPassword />} />
            <Route path='/dashboard' element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path='/projects' element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            } />
            <Route path='/project/:id' element={
              <ProtectedRoute>
                <ProjectDetails />
              </ProtectedRoute>
            } />
            <Route path='/upload' element={
              <ProtectedRoute>
                <UploadMeeting />
              </ProtectedRoute>
            } />
            <Route path='/record' element={
              <ProtectedRoute>
                <RecordMeeting />
              </ProtectedRoute>
            } />
            <Route path='/calendar' element={
              <ProtectedRoute>
                <CalendarPage />
              </ProtectedRoute>
            } />
            <Route path='/meeting/:id' element={
              <ProtectedRoute>
                <MeetingDetails />
              </ProtectedRoute>
            } />
          </Routes>
          <ToastContainer position="top-center" autoClose={3000} hideProgressBar newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

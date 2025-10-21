import React, { useState } from 'react';
import StudentResults from './StudentResults'; // Add this import
import './TeacherDashboard.css';

const TeacherDashboard = () => {
  const [isResultsSidebarOpen, setIsResultsSidebarOpen] = useState(false);

  return (
    <div className="teacher-dashboard">
      {/* Main Sidebar */}
      <div className="main-sidebar">
        <div className="sidebar-header">
          <h2>Teacher Dashboard</h2>
        </div>
        <div className="sidebar-menu">
          <button 
            className={`sidebar-item ${isResultsSidebarOpen ? 'active' : ''}`}
            onClick={() => setIsResultsSidebarOpen(true)}
          >
            📊 Student Results
          </button>
          {/* Add other sidebar items if needed */}
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="content-header">
          <h1>Welcome to Teacher Dashboard</h1>
          <p>Click "Student Results" in the sidebar to view student progress</p>
        </div>
      </div>

      {/* Student Results Sidebar */}
      <StudentResults 
        isOpen={isResultsSidebarOpen}
        onClose={() => setIsResultsSidebarOpen(false)}
      />
    </div>
  );
};

export default TeacherDashboard;
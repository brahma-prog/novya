import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DailyAttendanceView from './components/DailyAttendanceView';
import MonthlyReportView from './components/MonthlyReportView';
import Dashboard from './components/Dashboard';
import UserList from './components/UserList';
import StudentDetails from './components/StudentDetails';
import ParentDetails from './components/ParentDetails';
import StudentResults from './components/StudentResults';
import StudentDetail from './components/StudentDetail';

const App = () => {
  const [students, setStudents] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState({});
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const initialStudents = [
    { id: 1, name: 'Aarav Sharma', phone: '+91 98765 43210', email: 'aarav.sharma@gmail.com', studentId: 'STU001' },
    { id: 2, name: 'Vihaan Patel', phone: '+91 87654 32109', email: 'vihaan.patel@yahoo.com', studentId: 'STU002' },
    { id: 3, name: 'Aditya Singh', phone: '+91 76543 21098', email: 'aditya.singh@hotmail.com', studentId: 'STU003' },
    { id: 4, name: 'Sanya Reddy', phone: '+91 65432 10987', email: 'sanya.reddy@gmail.com', studentId: 'STU004' },
    { id: 5, name: 'Ananya Kumar', phone: '+91 94321 09876', email: 'ananya.kumar@yahoo.com', studentId: 'STU005' },
    { id: 6, name: 'Reyansh Gupta', phone: '+91 83210 98765', email: 'reyansh.gupta@gmail.com', studentId: 'STU006' },
    { id: 7, name: 'Ishaan Joshi', phone: '+91 72109 87654', email: 'ishaan.joshi@hotmail.com', studentId: 'STU007' },
    { id: 8, name: 'Myra Desai', phone: '+91 61098 76543', email: 'myra.desai@gmail.com', studentId: 'STU008' },
    { id: 9, name: 'Sai Iyer', phone: '+91 50987 65432', email: 'sai.iyer@yahoo.com', studentId: 'STU009' },
    { id: 10, name: 'Diya Choudhary', phone: '+91 49876 54321', email: 'diya.choudhary@gmail.com', studentId: 'STU010' }
  ];

  // Real-time clock
  useEffect(() => { 
    const timer = setInterval(() => setCurrentTime(new Date()), 1000); 
    return () => clearInterval(timer); 
  }, []);

  // Initialize sample data
  useEffect(() => { 
    const today = new Date().toISOString().split('T')[0];
    const sampleHistory = {};
    
    // Generate data for current month
    for (let i = 0; i < 20; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      sampleHistory[dateStr] = initialStudents.map(student => ({ 
        ...student, 
        status: Math.random() > 0.2 ? 'present' : Math.random() > 0.5 ? 'late' : 'absent', 
        checkInTime: new Date(date.setHours(8 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 60))) 
      }));
    }
    
    setAttendanceHistory(sampleHistory); 
    setStudents(sampleHistory[today] || initialStudents.map(s => ({...s, status: 'absent', checkInTime: null})));
  }, []);

  const handleViewChange = (view) => {
    setCurrentView(view);
    setSelectedStudent(null);
  };

  const handleViewStudentDetails = (student) => {
    setSelectedStudent(student);
    setCurrentView('studentDetail');
  };

  const handleBackToResults = () => {
    setSelectedStudent(null);
    setCurrentView('results');
  };

  const handleViewResults = () => {
    setCurrentView('results');
    setSelectedStudent(null);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
          attendanceHistory={attendanceHistory}
          students={students}
          currentTime={currentTime}
        />;
      case 'daily':
        return <DailyAttendanceView 
          students={students} 
          setStudents={setStudents}
          attendanceHistory={attendanceHistory}
          setAttendanceHistory={setAttendanceHistory}
          initialStudents={initialStudents}
          currentTime={currentTime}
        />;
      case 'monthly':
        return <MonthlyReportView 
          attendanceHistory={attendanceHistory}
          initialStudents={initialStudents}
        />;
      case 'userlist':
        return <UserList onViewChange={handleViewChange} />;
      case 'students':
        return <StudentDetails onViewChange={handleViewResults} />; // Updated to use handleViewResults
      case 'parents':
        return <ParentDetails />;
      case 'results':
        return <StudentResults onViewStudentDetails={handleViewStudentDetails} />;
      case 'studentDetail':
        return selectedStudent ? (
          <StudentDetail
            selectedStudent={selectedStudent}
            onBack={handleBackToResults}
          />
        ) : (
          <StudentResults onViewStudentDetails={handleViewStudentDetails} />
        );
      default:
        return <Dashboard 
          attendanceHistory={attendanceHistory}
          students={students}
          currentTime={currentTime}
        />;
    }
  };

  const mainContentStyle = {
    marginLeft: sidebarOpen ? '280px' : '80px',
    transition: 'margin-left 0.3s ease',
    minHeight: '100vh',
    backgroundColor: '#F4F8FB',
    padding: '20px'
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
      <Sidebar 
        isOpen={sidebarOpen} 
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        currentView={currentView}
        onViewChange={setCurrentView}
        currentTime={currentTime}
      />
      
      <main style={mainContentStyle}>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
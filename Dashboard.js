import React, { useState, useEffect } from 'react';
import { studentService } from './StudentDetails';

// Color variables
const colors = {
  primary: '#2D5D7B',
  primaryLight: 'rgba(45, 93, 123, 0.1)',
  secondary: '#79B3D7',
  accent: '#A62D69',
  accentLight: 'rgba(166, 45, 105, 0.1)',
  light: '#F4F8FB',
  dark: '#222831',
  success: '#3CB371',
  warning: '#FFC107',
  danger: '#DC3545',
  info: '#4DD0E1',
  muted: '#B0BEC5',
  white: '#FFFFFF',
  borderColor: 'rgba(0, 0, 0, 0.1)'
};

// Chart Components
const BarChart = ({ data, title, color = colors.primary }) => {
  const maxValue = Math.max(...data.map(item => item.value));
  
  return (
    <div style={{
      padding: '20px',
      backgroundColor: colors.white,
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      height: '100%',
      width: '100%'
    }}>
      <h4 style={{ 
        margin: '0 0 20px 0', 
        color: colors.dark,
        fontSize: '16px',
        fontWeight: '600'
      }}>{title}</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {data.map((item, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              minWidth: '100px', 
              fontSize: '12px',
              color: colors.dark,
              fontWeight: '500'
            }}>{item.label}</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <div 
                style={{
                  height: '24px',
                  width: `${(item.value / maxValue) * 100}%`,
                  backgroundColor: color,
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  padding: '0 8px',
                  minWidth: '40px',
                  transition: 'width 0.3s ease'
                }}
              >
                <span style={{ 
                  color: colors.white,
                  fontSize: '11px',
                  fontWeight: '600'
                }}>{item.value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const PieChart = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;

  return (
    <div style={{
      padding: '20px',
      backgroundColor: colors.white,
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      height: '100%',
      width: '100%'
    }}>
      <h4 style={{ 
        margin: '0 0 20px 0', 
        color: colors.dark,
        fontSize: '16px',
        fontWeight: '600'
      }}>{title}</h4>
      <div style={{ 
        position: 'relative', 
        width: '200px', 
        height: '200px', 
        margin: '0 auto 20px auto' 
      }}>
        <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100;
            const angle = (percentage / 100) * 360;
            const largeArcFlag = angle > 180 ? 1 : 0;
            
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            
            const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
            const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
            const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
            const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);
            
            const pathData = [
              `M 50 50`,
              `L ${x1} ${y1}`,
              `A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}`,
              `Z`
            ].join(' ');
            
            currentAngle = endAngle;
            
            return (
              <path
                key={index}
                d={pathData}
                fill={item.color}
                stroke={colors.white}
                strokeWidth="1"
              />
            );
          })}
        </svg>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center'
        }}>
          <div style={{ 
            fontSize: '18px',
            fontWeight: '700',
            color: colors.dark
          }}>{total}</div>
          <div style={{ 
            fontSize: '12px',
            color: colors.muted
          }}>Total</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.map((item, index) => (
          <div key={index} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            padding: '4px 0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span 
                style={{ 
                  width: '12px',
                  height: '12px',
                  backgroundColor: item.color,
                  borderRadius: '2px',
                  display: 'inline-block'
                }}
              ></span>
              <span style={{ 
                fontSize: '12px',
                color: colors.dark
              }}>{item.label}</span>
            </div>
            <span style={{ 
              fontSize: '12px',
              color: colors.muted,
              fontWeight: '500'
            }}>{item.value} ({Math.round((item.value / total) * 100)}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Dashboard = ({ onNavigateToAttendance }) => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    totalParents: 0,
    averagePerformance: 0,
    attendanceRate: 0,
    pendingCommunications: 0
  });

  const [recentActivities, setRecentActivities] = useState([]);
  const [quickStats, setQuickStats] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [chartData, setChartData] = useState({
    performanceDistribution: [],
    subjectPerformance: [],
    assessmentTypes: [],
    studentProgress: []
  });

  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    loadDashboardData();
    checkViewport();
    updateTime();
    
    const timeInterval = setInterval(updateTime, 1000);
    window.addEventListener('resize', checkViewport);
    
    return () => {
      clearInterval(timeInterval);
      window.removeEventListener('resize', checkViewport);
    };
  }, []);

  const updateTime = () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: true 
    });
    setCurrentTime(timeString);
  };

  const checkViewport = () => {
    const width = window.innerWidth;
    setIsMobile(width <= 768);
    setIsTablet(width > 768 && width <= 1024);
  };

  const loadDashboardData = () => {
    const students = studentService.getStudents();
    const activeStudents = students.filter(s => s.status === 'Active').length;
    
    let totalPerformance = 0;
    let studentsWithPerformance = 0;
    
    students.forEach(student => {
      const performance = studentService.getStudentPerformance(student.id);
      if (performance.overallPercentage > 0) {
        totalPerformance += performance.overallPercentage;
        studentsWithPerformance++;
      }
    });

    const averagePerformance = studentsWithPerformance > 0 
      ? Math.round(totalPerformance / studentsWithPerformance) 
      : 0;

    const attendanceRate = 87;
    const pendingCommunications = 12;

    setStats({
      totalStudents: students.length,
      activeStudents,
      totalParents: students.length,
      averagePerformance,
      attendanceRate,
      pendingCommunications
    });

    setQuickStats([
      { label: 'Quiz Completed', value: '45', change: '+12%', trend: 'up' },
      { label: 'Mock Tests', value: '23', change: '+5%', trend: 'up' },
      { label: 'Assignments', value: '67', change: '+8%', trend: 'up' },
      { label: 'Pending Reviews', value: '8', change: '-2%', trend: 'down' }
    ]);

    setChartData({
      performanceDistribution: [
        { label: 'Excellent (90-100%)', value: 8, color: colors.primary },
        { label: 'Good (80-89%)', value: 12, color: colors.secondary },
        { label: 'Average (70-79%)', value: 18, color: colors.info },
        { label: 'Needs Improvement', value: 7, color: colors.accent }
      ],
      subjectPerformance: [
        { label: 'Mathematics', value: 82 },
        { label: 'Physics', value: 78 },
        { label: 'Chemistry', value: 85 },
        { label: 'Biology', value: 76 },
        { label: 'Computer Science', value: 88 },
        { label: 'English', value: 81 }
      ],
      assessmentTypes: [
        { label: 'Quizzes', value: 45, color: colors.primary },
        { label: 'Mock Tests', value: 23, color: colors.secondary },
        { label: 'Assignments', value: 67, color: colors.info },
        { label: 'Projects', value: 12, color: colors.accent }
      ],
      studentProgress: [
        { label: 'Week 1', value: 65 },
        { label: 'Week 2', value: 72 },
        { label: 'Week 3', value: 78 },
        { label: 'Week 4', value: 82 },
        { label: 'Week 5', value: 85 },
        { label: 'Week 6', value: 87 }
      ]
    });

    setRecentActivities([
      { 
        id: 1, 
        type: 'quiz', 
        message: 'Mathematics quiz completed by John Smith', 
        time: '10 minutes ago',
        score: '85%'
      },
      { 
        id: 2, 
        type: 'communication', 
        message: 'New message from Sarah Johnson\'s parent', 
        time: '25 minutes ago',
        priority: 'high'
      },
      { 
        id: 3, 
        type: 'attendance', 
        message: 'Michael Brown marked absent today', 
        time: '1 hour ago',
        action: 'notify'
      },
      { 
        id: 4, 
        type: 'performance', 
        message: 'Emily Davis improved in Physics mock test', 
        time: '2 hours ago',
        improvement: '+15%'
      },
      { 
        id: 5, 
        type: 'system', 
        message: 'Weekly performance report generated', 
        time: '3 hours ago',
        action: 'view'
      }
    ]);
  };

  const filteredActivities = searchTerm
    ? recentActivities.filter(activity =>
        activity.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.type.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : recentActivities;

  const getPerformanceColor = (percentage) => {
    if (percentage >= 90) return colors.primary;
    if (percentage >= 80) return colors.secondary;
    if (percentage >= 70) return colors.info;
    return colors.accent;
  };

  const getTrendIcon = (trend) => {
    return trend === 'up' ? '↑' : '↓';
  };

  const getActivityIcon = (type) => {
    const icons = {
      quiz: '📝',
      communication: '💬',
      attendance: '👥',
      performance: '📊',
      system: '⚙️'
    };
    return icons[type] || '🔔';
  };

  // Handle attendance rate card click
  const handleAttendanceRateClick = () => {
    if (onNavigateToAttendance) {
      onNavigateToAttendance();
    }
  };

  // Responsive grid layouts
  const getMainStatsGrid = () => {
    if (isMobile) return '1fr';
    if (isTablet) return 'repeat(2, 1fr)';
    return 'repeat(4, 1fr)';
  };

  const getChartsGrid = () => {
    if (isMobile) return '1fr';
    if (isTablet) return 'repeat(2, 1fr)';
    return 'repeat(2, 1fr)';
  };

  const getMainLayoutGrid = () => {
    if (isMobile) return '1fr';
    if (isTablet) return '1fr';
    return '2fr 1fr';
  };

  const getQuickStatsGrid = () => {
    if (isMobile) return '1fr';
    return '1fr 1fr';
  };

  return (
    <div style={{
      padding: isMobile ? '16px' : '24px',
      backgroundColor: colors.light,
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Header Section */}
      <div style={{
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between',
        alignItems: isMobile ? 'flex-start' : 'flex-start',
        marginBottom: '32px',
        gap: '16px',
        width: '100%'
      }}>
        <div style={{ marginBottom: isMobile ? '16px' : '0' }}>
          <h1 style={{
            margin: '0 0 8px 0',
            color: colors.dark,
            fontSize: isMobile ? '24px' : '28px',
            fontWeight: '700'
          }}>Teacher Dashboard</h1>
          <p style={{
            margin: 0,
            color: colors.muted,
            fontSize: isMobile ? '14px' : '16px'
          }}>Welcome to Novya - Overview of your classroom activities</p>
        </div>
        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          gap: '12px',
          width: isMobile ? '100%' : 'auto'
        }}>
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            width: isMobile ? '100%' : '250px'
          }}>
            <input
              type="text"
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '10px 40px 10px 16px',
                border: `1px solid ${colors.borderColor}`,
                borderRadius: '6px',
                fontSize: '14px',
                width: '100%',
                backgroundColor: colors.white
              }}
            />
            <span style={{
              position: 'absolute',
              right: '12px',
              color: colors.muted
            }}>🔍</span>
          </div>
          <div style={{
            display: 'flex',
            gap: '8px',
            width: isMobile ? '100%' : 'auto'
          }}>
            <button style={{
              padding: '10px 16px',
              backgroundColor: colors.primary,
              color: colors.white,
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              flex: isMobile ? 1 : 'none'
            }}>Generate Report</button>
            <button style={{
              padding: '10px 16px',
              backgroundColor: 'transparent',
              color: colors.primary,
              border: `1px solid ${colors.primary}`,
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              flex: isMobile ? 1 : 'none'
            }}>Settings</button>
          </div>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: getMainStatsGrid(),
        gap: '16px',
        marginBottom: '32px',
        width: '100%'
      }}>
        {[
          { label: 'Total Students', value: stats.totalStudents, subtitle: `${stats.activeStudents} Active`, icon: '👨‍🎓', color: colors.primary },
          { label: 'Parents Connected', value: stats.totalParents, subtitle: 'All parents linked', icon: '👨‍👩‍👧‍👦', color: colors.secondary },
          { label: 'Avg Performance', value: `${stats.averagePerformance}%`, subtitle: 'Class average', icon: '📊', color: getPerformanceColor(stats.averagePerformance) },
          { 
            label: 'Attendance Rate', 
            value: `${stats.attendanceRate}%`, 
            subtitle: 'This month', 
            icon: '✅', 
            color: colors.accent,
            clickable: true,
            onClick: handleAttendanceRateClick
          }
        ].map((stat, index) => (
          <div 
            key={index} 
            style={{
              backgroundColor: colors.white,
              padding: isMobile ? '16px' : '24px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              border: `1px solid ${colors.borderColor}`,
              width: '100%',
              boxSizing: 'border-box',
              cursor: stat.clickable ? 'pointer' : 'default',
              transition: stat.clickable ? 'all 0.2s ease' : 'none'
            }}
            onClick={stat.onClick}
            onMouseOver={(e) => {
              if (stat.clickable) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
              }
            }}
            onMouseOut={(e) => {
              if (stat.clickable) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }
            }}
          >
            <div style={{
              width: isMobile ? '48px' : '60px',
              height: isMobile ? '48px' : '60px',
              borderRadius: '12px',
              backgroundColor: `${stat.color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: isMobile ? '20px' : '24px'
            }}>{stat.icon}</div>
            <div style={{ flex: 1 }}>
              <h3 style={{
                margin: '0 0 8px 0',
                fontSize: isMobile ? '12px' : '14px',
                color: colors.muted,
                fontWeight: '500'
              }}>{stat.label}</h3>
              <div style={{
                fontSize: isMobile ? '22px' : '28px',
                fontWeight: '700',
                color: stat.color,
                marginBottom: '4px'
              }}>{stat.value}</div>
              <div style={{
                fontSize: isMobile ? '11px' : '12px',
                color: colors.muted
              }}>{stat.subtitle}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: getMainLayoutGrid(),
        gap: '24px',
        width: '100%',
        alignItems: 'flex-start'
      }}>
        {/* Left Column - Main Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Assessment Charts Section */}
          <div style={{ 
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <h2 style={{
              margin: 0,
              color: colors.dark,
              fontSize: isMobile ? '18px' : '20px',
              fontWeight: '600'
            }}>Assessment Analytics</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: getChartsGrid(),
              gap: '20px',
              width: '100%'
            }}>
              <PieChart 
                data={chartData.performanceDistribution}
                title="Performance Distribution"
              />
              <BarChart 
                data={chartData.subjectPerformance}
                title="Subject-wise Performance"
              />
              <PieChart 
                data={chartData.assessmentTypes}
                title="Assessment Types"
              />
              <BarChart 
                data={chartData.studentProgress}
                title="Student Progress Trend"
                color={colors.secondary}
              />
            </div>
          </div>

          {/* Quick Stats */}
          <div style={{
            backgroundColor: colors.white,
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            padding: isMobile ? '16px' : '24px',
            border: `1px solid ${colors.borderColor}`,
            width: '100%'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'center',
              marginBottom: '20px',
              gap: isMobile ? '12px' : '0'
            }}>
              <h3 style={{
                margin: 0,
                color: colors.dark,
                fontSize: isMobile ? '16px' : '18px',
                fontWeight: '600'
              }}>Quick Statistics</h3>
              <span style={{
                padding: '4px 12px',
                backgroundColor: colors.primaryLight,
                color: colors.primary,
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}>This Week</span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: getQuickStatsGrid(),
              gap: '16px',
              width: '100%'
            }}>
              {quickStats.map((stat, index) => (
                <div key={index} style={{
                  textAlign: 'center',
                  padding: '16px',
                  backgroundColor: colors.light,
                  borderRadius: '8px',
                  border: `1px solid ${colors.borderColor}`,
                  width: '100%',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    fontSize: isMobile ? '20px' : '24px',
                    fontWeight: '700',
                    color: colors.primary,
                    marginBottom: '8px'
                  }}>{stat.value}</div>
                  <div style={{
                    fontSize: isMobile ? '12px' : '14px',
                    color: colors.dark,
                    marginBottom: '4px',
                    fontWeight: '500'
                  }}>{stat.label}</div>
                  <div style={{
                    fontSize: '12px',
                    color: stat.trend === 'up' ? colors.success : colors.danger,
                    fontWeight: '600'
                  }}>
                    {getTrendIcon(stat.trend)} {stat.change}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Latest Assessments */}
          <div style={{
            backgroundColor: colors.white,
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            padding: isMobile ? '16px' : '24px',
            border: `1px solid ${colors.borderColor}`,
            width: '100%'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'center',
              marginBottom: '20px',
              gap: isMobile ? '12px' : '0'
            }}>
              <h3 style={{
                margin: 0,
                color: colors.dark,
                fontSize: isMobile ? '16px' : '18px',
                fontWeight: '600'
              }}>Latest Assessments</h3>
              <span style={{
                padding: '4px 12px',
                backgroundColor: colors.primaryLight,
                color: colors.primary,
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}>Recent</span>
            </div>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginBottom: '20px',
              width: '100%'
            }}>
              {[
                { type: 'Mathematics Quiz', avg: '78%', completion: '45/50 completed', color: colors.primary },
                { type: 'Physics Mock Test', avg: '82%', completion: '38/50 completed', color: colors.secondary },
                { type: 'Chemistry Assignment', avg: '85%', completion: '42/50 completed', color: colors.info }
              ].map((assessment, index) => (
                <div key={index} style={{
                  padding: '12px',
                  backgroundColor: colors.light,
                  borderRadius: '8px',
                  border: `1px solid ${colors.borderColor}`,
                  width: '100%',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    fontSize: isMobile ? '13px' : '14px',
                    fontWeight: '600',
                    color: colors.dark,
                    marginBottom: '4px'
                  }}>{assessment.type}</div>
                  <div style={{
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    justifyContent: 'space-between',
                    alignItems: isMobile ? 'flex-start' : 'center',
                    gap: isMobile ? '4px' : '0'
                  }}>
                    <span style={{
                      fontSize: '12px',
                      color: assessment.color,
                      fontWeight: '600'
                    }}>Avg: {assessment.avg}</span>
                    <span style={{
                      fontSize: '12px',
                      color: colors.muted
                    }}>{assessment.completion}</span>
                  </div>
                </div>
              ))}
            </div>
            <button style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'transparent',
              color: colors.primary,
              border: `1px solid ${colors.primary}`,
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>View Detailed Results</button>
          </div>
        </div>

        {/* Right Column - Sidebar */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '24px',
          width: '100%',
          height: 'fit-content'
        }}>
          {/* Recent Activities */}
          <div style={{
            backgroundColor: colors.white,
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            padding: isMobile ? '16px' : '24px',
            border: `1px solid ${colors.borderColor}`,
            width: '100%'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'center',
              marginBottom: '20px',
              gap: isMobile ? '12px' : '0'
            }}>
              <h3 style={{
                margin: 0,
                color: colors.dark,
                fontSize: isMobile ? '16px' : '18px',
                fontWeight: '600'
              }}>Recent Activities</h3>
              <span style={{
                padding: '4px 12px',
                backgroundColor: colors.primaryLight,
                color: colors.primary,
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                {searchTerm ? `Filtered: ${filteredActivities.length}` : 'Live'}
              </span>
            </div>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              marginBottom: '20px',
              maxHeight: isMobile ? '300px' : '500px',
              overflowY: 'auto',
              width: '100%'
            }}>
              {filteredActivities.map(activity => (
                <div key={activity.id} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px',
                  backgroundColor: colors.light,
                  borderRadius: '8px',
                  border: `1px solid ${colors.borderColor}`,
                  width: '100%',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    width: isMobile ? '28px' : '32px',
                    height: isMobile ? '28px' : '32px',
                    borderRadius: '6px',
                    backgroundColor: colors.primaryLight,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: isMobile ? '12px' : '14px',
                    flexShrink: 0
                  }}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: isMobile ? '13px' : '14px',
                      color: colors.dark,
                      marginBottom: '4px',
                      lineHeight: '1.4',
                      wordWrap: 'break-word'
                    }}>{activity.message}</div>
                    <div style={{
                      display: 'flex',
                      flexDirection: isMobile ? 'column' : 'row',
                      alignItems: isMobile ? 'flex-start' : 'center',
                      gap: isMobile ? '4px' : '12px',
                      flexWrap: 'wrap'
                    }}>
                      <span style={{
                        fontSize: '12px',
                        color: colors.muted
                      }}>{activity.time}</span>
                      {activity.score && (
                        <span style={{
                          fontSize: '12px',
                          color: colors.primary,
                          fontWeight: '600'
                        }}>Score: {activity.score}</span>
                      )}
                      {activity.improvement && (
                        <span style={{
                          fontSize: '12px',
                          color: colors.success,
                          fontWeight: '600'
                        }}>{activity.improvement}</span>
                      )}
                      {activity.priority === 'high' && (
                        <span style={{
                          padding: '2px 8px',
                          backgroundColor: colors.accentLight,
                          color: colors.accent,
                          borderRadius: '12px',
                          fontSize: '10px',
                          fontWeight: '600'
                        }}>High Priority</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {filteredActivities.length === 0 && searchTerm && (
                <div style={{
                  textAlign: 'center',
                  padding: '40px',
                  color: colors.muted,
                  width: '100%'
                }}>
                  <p>No activities found matching "{searchTerm}"</p>
                </div>
              )}
            </div>
            <button style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'transparent',
              color: colors.primary,
              border: `1px solid ${colors.primary}`,
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>View All Activities</button>
          </div>

          {/* Communication Overview */}
          <div style={{
            backgroundColor: colors.white,
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            padding: isMobile ? '16px' : '24px',
            border: `1px solid ${colors.borderColor}`,
            width: '100%'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'center',
              marginBottom: '20px',
              gap: isMobile ? '12px' : '0'
            }}>
              <h3 style={{
                margin: 0,
                color: colors.dark,
                fontSize: isMobile ? '16px' : '18px',
                fontWeight: '600'
              }}>Communication Overview</h3>
              <span style={{
                padding: '4px 12px',
                backgroundColor: colors.accentLight,
                color: colors.accent,
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}>{stats.pendingCommunications} New</span>
            </div>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              marginBottom: '20px',
              width: '100%'
            }}>
              {[
                { icon: '💬', count: '24', label: 'Student Messages', color: colors.primary },
                { icon: '👨‍👩‍👧‍👦', count: '18', label: 'Parent Messages', color: colors.secondary },
                { icon: '📋', count: '7', label: 'Meeting Requests', color: colors.accent }
              ].map((comm, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '12px',
                  backgroundColor: colors.light,
                  borderRadius: '8px',
                  border: `1px solid ${colors.borderColor}`,
                  width: '100%',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    width: isMobile ? '36px' : '40px',
                    height: isMobile ? '36px' : '40px',
                    borderRadius: '8px',
                    backgroundColor: `${comm.color}20`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: isMobile ? '14px' : '16px'
                  }}>{comm.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: isMobile ? '16px' : '18px',
                      fontWeight: '700',
                      color: comm.color,
                      marginBottom: '2px'
                    }}>{comm.count}</div>
                    <div style={{
                      fontSize: isMobile ? '11px' : '12px',
                      color: colors.muted
                    }}>{comm.label}</div>
                  </div>
                </div>
              ))}
            </div>
            <button style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'transparent',
              color: colors.primary,
              border: `1px solid ${colors.primary}`,
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>View All Messages</button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: '32px', width: '100%' }}>
        <h3 style={{
          margin: '0 0 16px 0',
          color: colors.dark,
          fontSize: isMobile ? '18px' : '20px',
          fontWeight: '600'
        }}>Quick Actions</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          width: '100%'
        }}>
          {[
            { icon: '📝', label: 'Create Quiz', color: colors.primary },
            { icon: '📊', label: 'View Reports', color: colors.secondary },
            { icon: '💬', label: 'Send Announcement', color: colors.info },
            { icon: '👥', label: 'Mark Attendance', color: colors.accent }
          ].map((action, index) => (
            <button key={index} style={{
              padding: isMobile ? '16px' : '20px',
              backgroundColor: colors.white,
              border: `2px solid ${action.color}`,
              borderRadius: '12px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.2s ease',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              <div style={{
                width: isMobile ? '40px' : '48px',
                height: isMobile ? '40px' : '48px',
                borderRadius: '8px',
                backgroundColor: `${action.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: isMobile ? '18px' : '20px'
              }}>{action.icon}</div>
              <span style={{
                fontSize: isMobile ? '12px' : '14px',
                fontWeight: '600',
                color: colors.dark,
                textAlign: 'center'
              }}>{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
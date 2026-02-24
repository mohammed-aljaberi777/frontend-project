import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { ProfilePage } from './ProfilePage';
import { NotificationsPage } from './NotificationsPage';
import { DashboardHome } from './DashboardHome';
import { CreateMeetingPage } from './CreateMeetingPage';
import { ManageSchedulePage } from './ManageSchedulePage';
import { CalendarSyncPage } from './CalendarSyncPage';
import { NotesPage } from './NotesPage';
import { UserManagementPage } from './UserManagementPage';
import { MeetingReportsListPage } from './MeetingReportsListPage';
import { UploadReportPage } from './UploadReportPage';
import { ReviewReportPage } from './ReviewReportPage';
import { AuditLogsPage } from './AuditLogsPage';
import { useUser } from '../contexts/UserContext';

export type PageType = 'dashboard' | 'meetings' | 'manage-schedule' | 'calendar' | 'notifications' | 'user-management' | 'notes' | 'profile' | 'meeting-reports' | 'upload-report' | 'review-report' | 'audit-logs';

interface DashboardProps {
  user: {
    name: string;
    email: string;
    department: string;
    phone: string;
  };
  onLogout: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
  userType: 'admin' | 'dean' | 'director';
}

export function Dashboard({ user, onLogout, isDarkMode, setIsDarkMode, userType }: DashboardProps) {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [reviewReportId, setReviewReportId] = useState<string>('');
  const { userProfile } = useUser();

  const handleNavigateToReview = (reportId: string) => {
    setReviewReportId(reportId);
    setCurrentPage('review-report');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardHome isDarkMode={isDarkMode} onNavigateToNotifications={() => setCurrentPage('notifications')} />;
      case 'meetings':
        return <CreateMeetingPage isDarkMode={isDarkMode} />;
      case 'manage-schedule':
        return <ManageSchedulePage isDarkMode={isDarkMode} />;
      case 'calendar':
        return <CalendarSyncPage isDarkMode={isDarkMode} />;
      case 'notifications':
        return <NotificationsPage isDarkMode={isDarkMode} />;
      case 'user-management':
        return <UserManagementPage isDarkMode={isDarkMode} />;
      case 'notes':
        return <NotesPage isDarkMode={isDarkMode} />;
      case 'profile':
        return (
          <ProfilePage 
            user={userProfile || user} 
            onLogout={onLogout} 
            isDarkMode={isDarkMode} 
            userType={userType} 
            onNavigateToAuditLogs={() => setCurrentPage('audit-logs')} 
          />
        );
      case 'meeting-reports':
        return (
          <MeetingReportsListPage 
            isDarkMode={isDarkMode} 
            onNavigateToUpload={() => setCurrentPage('upload-report')}
            onNavigateToReview={handleNavigateToReview}
          />
        );
      case 'upload-report':
        return (
          <UploadReportPage 
            isDarkMode={isDarkMode} 
            onNavigateBack={() => setCurrentPage('meeting-reports')}
          />
        );
      case 'review-report':
        return (
          <ReviewReportPage 
            isDarkMode={isDarkMode} 
            reportId={reviewReportId}
            onNavigateBack={() => setCurrentPage('meeting-reports')}
          />
        );
      case 'audit-logs':
        return <AuditLogsPage isDarkMode={isDarkMode} />;
      default:
        return <DashboardHome isDarkMode={isDarkMode} />;
    }
  };

  return (
    <div className={`flex min-h-screen ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f6f8fa]'}`}>
      <Sidebar 
        currentPage={currentPage} 
        onPageChange={setCurrentPage} 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode} 
        userType={userType} 
        onLogout={onLogout} 
      />
      <div className="ml-64 flex-1 overflow-y-auto">
        {renderPage()}
      </div>
    </div>
  );
}
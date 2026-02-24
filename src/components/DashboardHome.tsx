import { Calendar, Clock, Users, CheckCircle, MapPin, Bell, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { useMeetings } from '../contexts/MeetingsContext';
import { useNotifications } from '../contexts/NotificationsContext';
import { useState, useRef, useEffect } from 'react';

interface DashboardHomeProps {
  isDarkMode: boolean;
  onNavigateToNotifications: () => void;
}

export function DashboardHome({ isDarkMode, onNavigateToNotifications }: DashboardHomeProps) {
  const { meetings, upcomingMeetings, pastMeetings } = useMeetings();
  const { notifications, markAsRead } = useNotifications();
  const [upcomingPage, setUpcomingPage] = useState(0);
  const [pastPage, setPastPage] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const MEETINGS_PER_PAGE = 5;
  
  // Count unread notifications
  const unreadCount = notifications.filter(n => !n.read).length;

  // Close notifications popup when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  // Add this helper function to MeetingsContext.tsx
const getMeetingWithLocation = (meeting: Meeting) => {
  // Try to get location from localStorage
  const storedMeetings = localStorage.getItem('rsdd-meetings');
  if (storedMeetings) {
    const parsed: Meeting[] = JSON.parse(storedMeetings);
    const storedMeeting = parsed.find(m => m.id === meeting.id);
    if (storedMeeting?.location) {
      return { ...meeting, location: storedMeeting.location };
    }
  }
  return meeting;
 };

// Then in your DashboardHome.tsx, use:
 {meetings.map(meeting => {
  const meetingWithLocation = getMeetingWithLocation(meeting);
  // Now use meetingWithLocation.location
 })}

  // Helper function to format notification time
  const formatNotificationTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };
  
  // Filter upcoming meetings (meetings with dates in the future or today)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  

  const stats = [
    {
      title: 'Upcoming Meetings',
      value: upcomingMeetings.length.toString(),
      icon: Calendar,
      color: 'bg-[#3b82f6]'
    },
    {
      title: 'Pending Tasks',
      value: '7',
      icon: Clock,
      color: 'bg-[#f97316]'
    },
    {
      title: 'Active Users',
      value: '24',
      icon: Users,
      color: 'bg-[#10b981]'
    },
    {
      title: 'Completed',
      value: '45',
      icon: CheckCircle,
      color: 'bg-[#a855f7]'
    }
  ];

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'Meeting':
        return 'bg-[#3b82f6] hover:bg-[#2563eb]';
      case 'Review':
        return 'bg-[#8b5cf6] hover:bg-[#7c3aed]';
      case 'Planning':
        return 'bg-[#ec4899] hover:bg-[#db2777]';
      default:
        return 'bg-[#3b82f6] hover:bg-[#2563eb]';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const recentReminders = [
    {
      id: '1',
      title: 'Submit quarterly report by Friday',
      time: '2 hours ago',
      type: 'urgent'
    },
    {
      id: '2',
      title: 'Review new course proposals',
      time: '5 hours ago',
      type: 'normal'
    },
    {
      id: '3',
      title: 'Approve faculty leave requests',
      time: '1 day ago',
      type: 'normal'
    }
  ];

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#1a2332]' : 'bg-[#f8f9fa]'}`}>
      {/* Header with Notification Icon */}
      <div className={`sticky top-0 z-10 ${isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-[#f8f9fa] border-[#e5e7eb]'} border-b px-8 py-4`}>
        <div className="flex items-center justify-end">
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-full transition-colors ${
                isDarkMode 
                  ? 'hover:bg-[#273446] text-white' 
                  : 'hover:bg-white text-[#1a1a1a]'
              }`}
            >
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#ef4444] text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Popup */}
            {showNotifications && (
              <div className={`absolute right-0 mt-2 w-96 rounded-lg shadow-2xl border z-50 ${
                isDarkMode 
                  ? 'bg-[#273446] border-[#3a4556]' 
                  : 'bg-white border-[#e5e7eb]'
              }`}>
                <div className={`flex items-center justify-between p-4 border-b ${
                  isDarkMode ? 'border-[#3a4556]' : 'border-[#e5e7eb]'
                }`}>
                  <div>
                    <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>New Notifications</h3>
                    <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className={`p-1 rounded-full transition-colors ${
                      isDarkMode 
                        ? 'hover:bg-[#1a2332] text-[#8b94a8]' 
                        : 'hover:bg-[#f3f4f6] text-[#666666]'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="max-h-96 overflow-y-auto">
                  {notifications.filter(n => !n.read).length === 0 ? (
                    <div className={`text-center py-8 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No new notifications</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-opacity-50">
                      {notifications.filter(n => !n.read).slice(0, 5).map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => markAsRead(notification.id)}
                          className={`p-4 cursor-pointer transition-colors ${
                            isDarkMode 
                              ? 'bg-[#1f2937] hover:bg-[#1a2332]' 
                              : 'bg-blue-50 hover:bg-blue-100'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0 bg-[#3b82f6]"></div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm mb-1 ${
                                isDarkMode ? 'text-white' : 'text-[#1a1a1a]'
                              }`}>
                                {notification.message}
                              </p>
                              <p className={`text-xs ${
                                isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
                              }`}>
                                {formatNotificationTime(notification.time)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {notifications.filter(n => !n.read).length > 0 && (
                  <div className={`p-3 border-t ${
                    isDarkMode ? 'border-[#3a4556]' : 'border-[#e5e7eb]'
                  }`}>
                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        onNavigateToNotifications();
                      }}
                      className={`w-full py-2 px-4 rounded-lg text-sm transition-colors ${
                        isDarkMode 
                          ? 'bg-[#2463eb] hover:bg-[#1d4ed8] text-white' 
                          : 'bg-[#2463eb] hover:bg-[#1d4ed8] text-white'
                      }`}
                    >
                      View All Notifications
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="mb-8">
          <h1 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Welcome back</h1>
          <p className={isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}>Here's what's happening with your schedule today.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className={isDarkMode ? 'bg-[#273446] border-[#3a4556]' : 'bg-white border-[#e5e7eb]'}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>{stat.title}</CardTitle>
                  <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={isDarkMode ? 'text-white text-3xl' : 'text-[#1a1a1a] text-3xl'}>{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className={isDarkMode ? 'bg-[#273446] border-[#3a4556]' : 'bg-white border-[#e5e7eb]'}>
              <CardHeader>
                <CardTitle className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Upcoming Meetings - Your scheduled meetings and deadlines</CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingMeetings.length === 0 ? (
                  <div className={`text-center py-12 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No upcoming meetings scheduled</p>
                    <p className="text-sm mt-2">Create your first meeting to get started!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingMeetings.slice(upcomingPage * MEETINGS_PER_PAGE, (upcomingPage + 1) * MEETINGS_PER_PAGE).map((meeting) => (
                      <div
                        key={meeting.id}
                        className={`rounded-lg p-4 border ${
                          isDarkMode 
                            ? 'bg-[#1f2937] border-[#374151]' 
                            : 'bg-[#f8f9fa] border-[#e5e7eb]'
                        }`}
                      >
                        <div className="flex items-start gap-4 mb-3">
                          <div className="w-12 h-12 bg-[#3b82f6] rounded-lg flex items-center justify-center flex-shrink-0">
                            <Calendar className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>{meeting.title}</h3>
                            </div>
                            <div className={`flex flex-col gap-2 text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                              <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {formatDate(meeting.date)} at {formatTime(meeting.time)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {meeting.location}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {meeting.attendees.length > 0 && (
                          <div className={`mt-4 pt-3 border-t ${isDarkMode ? 'border-[#374151]' : 'border-[#e5e7eb]'}`}>
                            <p className={`text-xs mb-2 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Attendees ({meeting.attendees.length}):</p>
                            <div className="flex flex-wrap gap-2">
                              {meeting.attendees.map((attendee, idx) => (
                                <span key={idx} className={`text-xs px-2 py-1 rounded-full ${
                                  isDarkMode ? 'bg-[#0f1621] text-[#8b94a8]' : 'bg-[#f3f4f6] text-[#666666]'
                                }`}>
                                  {attendee}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {upcomingMeetings.length > MEETINGS_PER_PAGE && (
                      <div className="flex justify-between items-center mt-4">
                        <button
                          onClick={() => setUpcomingPage(upcomingPage > 0 ? upcomingPage - 1 : upcomingPage)}
                          className={`p-2 rounded-full transition-colors ${
                            upcomingPage === 0
                              ? isDarkMode ? 'text-[#4a5568] cursor-not-allowed' : 'text-gray-300 cursor-not-allowed'
                              : isDarkMode 
                                ? 'hover:bg-[#273446] text-white' 
                                : 'hover:bg-white text-[#1a1a1a]'
                          }`}
                          disabled={upcomingPage === 0}
                        >
                          <ChevronLeft className="w-6 h-6" />
                        </button>
                        <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                          {upcomingPage + 1} / {Math.ceil(upcomingMeetings.length / MEETINGS_PER_PAGE)}
                        </span>
                        <button
                          onClick={() => setUpcomingPage(upcomingPage < Math.ceil(upcomingMeetings.length / MEETINGS_PER_PAGE) - 1 ? upcomingPage + 1 : upcomingPage)}
                          className={`p-2 rounded-full transition-colors ${
                            upcomingPage >= Math.ceil(upcomingMeetings.length / MEETINGS_PER_PAGE) - 1
                              ? isDarkMode ? 'text-[#4a5568] cursor-not-allowed' : 'text-gray-300 cursor-not-allowed'
                              : isDarkMode 
                                ? 'hover:bg-[#273446] text-white' 
                                : 'hover:bg-white text-[#1a1a1a]'
                          }`}
                          disabled={upcomingPage >= Math.ceil(upcomingMeetings.length / MEETINGS_PER_PAGE) - 1}
                        >
                          <ChevronRight className="w-6 h-6" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Past Meetings Section */}
            {pastMeetings.length > 0 && (
              <Card className={`mt-6 ${isDarkMode ? 'bg-[#273446] border-[#3a4556]' : 'bg-white border-[#e5e7eb]'}`}>
                <CardHeader>
                  <CardTitle className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Past Meetings - Completed meetings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pastMeetings.slice(pastPage * MEETINGS_PER_PAGE, (pastPage + 1) * MEETINGS_PER_PAGE).map((meeting) => (
                      <div
                        key={meeting.id}
                        className={`rounded-lg p-4 border ${
                          isDarkMode 
                            ? 'bg-[#1f2937] border-[#374151] opacity-75' 
                            : 'bg-[#f8f9fa] border-[#e5e7eb] opacity-75'
                        }`}
                      >
                        <div className="flex items-start gap-4 mb-3">
                          <div className="w-12 h-12 bg-[#6b7280] rounded-lg flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>{meeting.title}</h3>
                            </div>
                            <div className={`flex flex-col gap-2 text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                              <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {formatDate(meeting.date)} at {formatTime(meeting.time)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {meeting.location}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {meeting.attendees.length > 0 && (
                          <div className={`mt-4 pt-3 border-t ${isDarkMode ? 'border-[#374151]' : 'border-[#e5e7eb]'}`}>
                            <p className={`text-xs mb-2 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Attendees ({meeting.attendees.length}):</p>
                            <div className="flex flex-wrap gap-2">
                              {meeting.attendees.map((attendee, idx) => (
                                <span key={idx} className={`text-xs px-2 py-1 rounded-full ${
                                  isDarkMode ? 'bg-[#0f1621] text-[#8b94a8]' : 'bg-[#f3f4f6] text-[#666666]'
                                }`}>
                                  {attendee}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {pastMeetings.length > MEETINGS_PER_PAGE && (
                      <div className="flex justify-between items-center mt-4">
                        <button
                          onClick={() => setPastPage(pastPage > 0 ? pastPage - 1 : pastPage)}
                          className={`p-2 rounded-full transition-colors ${
                            pastPage === 0
                              ? isDarkMode ? 'text-[#4a5568] cursor-not-allowed' : 'text-gray-300 cursor-not-allowed'
                              : isDarkMode 
                                ? 'hover:bg-[#273446] text-white' 
                                : 'hover:bg-white text-[#1a1a1a]'
                          }`}
                          disabled={pastPage === 0}
                        >
                          <ChevronLeft className="w-6 h-6" />
                        </button>
                        <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                          {pastPage + 1} / {Math.ceil(pastMeetings.length / MEETINGS_PER_PAGE)}
                        </span>
                        <button
                          onClick={() => setPastPage(pastPage < Math.ceil(pastMeetings.length / MEETINGS_PER_PAGE) - 1 ? pastPage + 1 : pastPage)}
                          className={`p-2 rounded-full transition-colors ${
                            pastPage >= Math.ceil(pastMeetings.length / MEETINGS_PER_PAGE) - 1
                              ? isDarkMode ? 'text-[#4a5568] cursor-not-allowed' : 'text-gray-300 cursor-not-allowed'
                              : isDarkMode 
                                ? 'hover:bg-[#273446] text-white' 
                                : 'hover:bg-white text-[#1a1a1a]'
                          }`}
                          disabled={pastPage >= Math.ceil(pastMeetings.length / MEETINGS_PER_PAGE) - 1}
                        >
                          <ChevronRight className="w-6 h-6" />
                        </button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card className={isDarkMode ? 'bg-[#273446] border-[#3a4556]' : 'bg-white border-[#e5e7eb]'}>
              <CardHeader>
                <CardTitle className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Recent Reminders - Important notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentReminders.map((reminder) => (
                    <div
                      key={reminder.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-[#1f2937] border-[#374151]' 
                          : 'bg-[#f8f9fa] border-[#e5e7eb]'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                        reminder.type === 'urgent' ? 'bg-[#ef4444]' : 'bg-[#f97316]'
                      }`}></div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm mb-1 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>{reminder.title}</p>
                        <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>{reminder.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
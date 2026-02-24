import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Plus, X, FileText, MapPin, Search, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { toast } from 'sonner';
import { useMeetings } from '../contexts/MeetingsContext';
import { useNotifications } from '../contexts/NotificationsContext';
import { useUser } from '../contexts/UserContext';
import api from '../services/api';

interface CreateMeetingPageProps {
  isDarkMode: boolean;
}

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
}

export function CreateMeetingPage({ isDarkMode }: CreateMeetingPageProps) {
  const { addMeeting } = useMeetings();
  const { addNotification } = useNotifications();
  const { userProfile } = useUser();
  
  const [meetingData, setMeetingData] = useState({
    title: '',
    date: '',
    time: '',
    duration: '60',
    location: '',
  });
  
  const [attendeeIds, setAttendeeIds] = useState<number[]>([userProfile?.id || 1]); // Include current user by default
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [agendaFile, setAgendaFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [displayTime, setDisplayTime] = useState('');

  // Fetch available users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoadingUsers(true);
        const response = await api.get('/users', {
          params: {
            per_page: 100,
            is_active: true
          }
        });
        
        // Extract users from response
        const responseData = response.data;
        const users = responseData?.data?.items || responseData?.items || [];
        
        if (Array.isArray(users)) {
          setAvailableUsers(users);
        } else {
          console.warn('Unexpected users response format:', responseData);
        }
      } catch (error) {
        console.error('Failed to fetch users:', error);
        toast.error('Could not load users');
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

  // Convert 12-hour to 24-hour (HH:MM format)
  const convertTo24Hour = (time12h: string): string => {
    if (!time12h) return '';
    
    time12h = time12h.trim().toUpperCase();
    const hasAmPm = time12h.includes('AM') || time12h.includes('PM');
    
    if (hasAmPm) {
      const [time, modifier] = time12h.split(/(AM|PM)/i);
      const [hours, minutes] = time.split(':').map(Number);
      
      let hours24 = hours;
      
      if (modifier.toUpperCase() === 'PM' && hours !== 12) {
        hours24 = hours + 12;
      } else if (modifier.toUpperCase() === 'AM' && hours === 12) {
        hours24 = 0;
      }
      
      return `${hours24.toString().padStart(2, '0')}:${minutes?.toString().padStart(2, '0') || '00'}`;
    }
    
    // Already in 24-hour format, ensure HH:MM
    const [hours, minutes] = time12h.split(':').map(part => parseInt(part) || 0);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const formatTimeForDisplay = (time24h: string): string => {
    if (!time24h) return '';
    
    const [hours, minutes] = time24h.split(':').map(Number);
    
    if (isNaN(hours) || isNaN(minutes)) return time24h;
    
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputTime = e.target.value;
    setDisplayTime(inputTime);
    
    // Convert to 24-hour format (HH:MM) for backend
    const time24h = convertTo24Hour(inputTime);
    setMeetingData(prev => ({ ...prev, time: time24h }));
  };

  const handleAddAttendee = (userId: number) => {
    if (!attendeeIds.includes(userId)) {
      setAttendeeIds([...attendeeIds, userId]);
      setSearchQuery('');
      setIsUserDropdownOpen(false);
    }
  };

  const handleRemoveAttendee = (userId: number) => {
    setAttendeeIds(attendeeIds.filter(id => id !== userId));
  };

  const getAttendeeById = (userId: number): User | undefined => {
    return availableUsers.find(user => user.id === userId);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file type (PDF only based on backend)
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        toast.error('Please upload a PDF file');
        return;
      }
      // Check file size (e.g., 10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      setAgendaFile(file);
    }
  };

  const handleScheduleMeeting = async () => {
    // Validation
    if (!meetingData.title || !meetingData.date || !meetingData.time) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (attendeeIds.length === 0) {
      toast.error('Please add at least one attendee');
      return;
    }

    // Validate time format is HH:MM
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(meetingData.time)) {
      toast.error('Time must be in HH:MM format (e.g., 14:30)');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Prepare FormData exactly as backend expects
      const formData = new FormData();
      
      // Required fields
      formData.append('title', meetingData.title.trim());
      formData.append('date', meetingData.date);
      formData.append('time', meetingData.time); // HH:MM format
      
      // Attendee IDs as multiple form values with []
      attendeeIds.forEach(id => {
        formData.append('attendee_ids[]', id.toString());
      });
      
      // Optional agenda file
      if (agendaFile) {
        formData.append('agenda', agendaFile);
      }
      
      console.log('Sending meeting data:');
      for (let [key, value] of formData.entries()) {
        console.log(key, value instanceof File ? `File: ${value.name}` : value);
      }
      
      await addMeeting({
        title: meetingData.title,
        date: meetingData.date,
        time: meetingData.time,
        duration: meetingData.duration,
        location: '',
        attendees: attendeeIds.map(id => getAttendeeById(id)?.full_name || `User ${id}`),
        attendee_ids: attendeeIds,
        agendaFile: agendaFile
      });
      
      // Add notification
      addNotification({
        title: 'New Meeting Scheduled',
        message: `${meetingData.title} has been scheduled for ${meetingData.date} at ${formatTimeForDisplay(meetingData.time)}`,
        type: 'meeting',
      });
      
      toast.success('Meeting scheduled successfully!');
      
      // Reset form
      setMeetingData({
        title: '',
        date: '',
        time: '',
        duration: '60',
        location: '',
      });
      setDisplayTime('');
      setAttendeeIds([userProfile?.id || 1]);
      setAgendaFile(null);
      
    } catch (error: any) {
      console.error('Failed to schedule meeting:', error);
      
      // Show detailed error message
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors?.title ||
                          'Failed to schedule meeting. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter users based on search
  const filteredUsers = availableUsers.filter(user => {
    if (!searchQuery) return false;
    
    const searchLower = searchQuery.toLowerCase();
    return (
      user.username.toLowerCase().includes(searchLower) ||
      user.full_name?.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower) ||
      user.first_name?.toLowerCase().includes(searchLower) ||
      user.last_name?.toLowerCase().includes(searchLower)
    );
  });

  // Set default date and time
  useEffect(() => {
    const now = new Date();
    
    // Default date: today
    const today = now.toISOString().split('T')[0];
    
    // Default time: next hour, rounded to 15 minutes
    const nextHour = new Date(now.getTime() + 60 * 60 * 1000);
    nextHour.setMinutes(Math.ceil(nextHour.getMinutes() / 15) * 15);
    
    const hours24 = nextHour.getHours().toString().padStart(2, '0');
    const minutes = nextHour.getMinutes().toString().padStart(2, '0');
    
    const time24h = `${hours24}:${minutes}`;
    const timeDisplay = formatTimeForDisplay(time24h);
    
    setMeetingData(prev => ({
      ...prev,
      date: today,
      time: time24h,
    }));
    setDisplayTime(timeDisplay);
  }, []);

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f8f9fa]'} p-8`}>
      <div className="max-w-4xl">
        <div className="mb-8">
          <h1 className={`mb-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>Schedule a New Meeting</h1>
          <p className={isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}>
            {userProfile ? `Creating meeting as ${userProfile.name} (${userProfile.role})` : 'Use the form below to create and schedule a new meeting.'}
          </p>
        </div>

        <div className={`rounded-lg p-8 border ${
          isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
        }`}>
          <div className="space-y-6">
            {/* Title */}
            <div>
              <Label className={`mb-2 block ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                Title *
              </Label>
              <Input
                placeholder="Enter meeting title"
                value={meetingData.title}
                onChange={(e) => setMeetingData({ ...meetingData, title: e.target.value })}
                className={isDarkMode 
                  ? 'bg-[#0f1621] border-[#2a3544] text-white placeholder:text-[#4a5568]'
                  : 'bg-white border-[#d1d5db] text-[#1a1a1a] placeholder:text-[#999999]'
                }
              />
            </div>

            {/* Date and Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={`mb-2 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  <Calendar className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#2463eb]'}`} />
                  Date *
                </Label>
                <Input
                  type="date"
                  value={meetingData.date}
                  onChange={(e) => setMeetingData({ ...meetingData, date: e.target.value })}
                  className={isDarkMode 
                    ? 'bg-[#0f1621] border-[#2a3544] text-white placeholder:text-[#4a5568]'
                    : 'bg-white border-[#d1d5db] text-[#1a1a1a] placeholder:text-[#999999]'
                  }
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <Label className={`mb-2 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  <Clock className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#2463eb]'}`} />
                  Duration (minutes)
                </Label>
                <Input
                  type="number"
                  placeholder="60"
                  value={meetingData.duration}
                  onChange={(e) => setMeetingData({ ...meetingData, duration: e.target.value })}
                  className={isDarkMode 
                    ? 'bg-[#0f1621] border-[#2a3544] text-white placeholder:text-[#4a5568]'
                    : 'bg-white border-[#d1d5db] text-[#1a1a1a] placeholder:text-[#999999]'
                  }
                  min="15"
                  max="480"
                />
              </div>
            </div>

            {/* Time Input */}
            <div>
              <Label className={`mb-2 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                <Clock className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#2463eb]'}`} />
                Time * (HH:MM)
              </Label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="e.g., 2:30 PM or 14:30"
                  value={displayTime}
                  onChange={handleTimeChange}
                  className={isDarkMode 
                    ? 'bg-[#0f1621] border-[#2a3544] text-white placeholder:text-[#4a5568]'
                    : 'bg-white border-[#d1d5db] text-[#1a1a1a] placeholder:text-[#999999]'
                  }
                />
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const time24h = '09:00';
                      setMeetingData(prev => ({ ...prev, time: time24h }));
                      setDisplayTime(formatTimeForDisplay(time24h));
                    }}
                    className={isDarkMode 
                      ? 'border-[#2a3544] text-[#8b94a8] hover:bg-[#1a2332]'
                      : 'border-[#d1d5db] text-[#666666] hover:bg-[#f8f9fa]'
                    }
                  >
                    9 AM
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const time24h = '14:00';
                      setMeetingData(prev => ({ ...prev, time: time24h }));
                      setDisplayTime(formatTimeForDisplay(time24h));
                    }}
                    className={isDarkMode 
                      ? 'border-[#2a3544] text-[#8b94a8] hover:bg-[#1a2332]'
                      : 'border-[#d1d5db] text-[#666666] hover:bg-[#f8f9fa]'
                    }
                  >
                    2 PM
                  </Button>
                </div>
              </div>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                Backend expects: {meetingData.time ? `${meetingData.time}` : 'No time set'} (HH:MM format)
              </p>
            </div>

            {/* Attendees Selection */}
            <div>
              <Label className={`mb-2 block ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                Attendees *
                <span className="text-xs text-gray-500 ml-2">
                  ({attendeeIds.length} selected)
                </span>
              </Label>
              
              {/* Search and Add Attendee */}
              <div className="relative mb-3">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                      isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
                    }`} />
                    <Input
                      placeholder="Search users by name, username, or email"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (e.target.value) {
                          setIsUserDropdownOpen(true);
                        } else {
                          setIsUserDropdownOpen(false);
                        }
                      }}
                      onFocus={() => setIsUserDropdownOpen(true)}
                      className={`pl-10 ${isDarkMode 
                        ? 'bg-[#0f1621] border-[#2a3544] text-white'
                        : 'bg-white border-[#d1d5db] text-[#1a1a1a]'
                      }`}
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    variant="outline"
                    className={isDarkMode 
                      ? 'border-[#2a3544] text-[#8b94a8] hover:bg-[#1a2332]'
                      : 'border-[#d1d5db] text-[#666666] hover:bg-[#f8f9fa]'
                    }
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* User Dropdown */}
                {isUserDropdownOpen && searchQuery && (
                  <div className={`absolute z-10 w-full mt-1 rounded-lg border shadow-lg max-h-60 overflow-y-auto ${
                    isDarkMode 
                      ? 'bg-[#1a2332] border-[#2a3544]' 
                      : 'bg-white border-[#e5e7eb]'
                  }`}>
                    {isLoadingUsers ? (
                      <div className="p-3 text-center">
                        <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                        <span className={`ml-2 text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                          Loading users...
                        </span>
                      </div>
                    ) : filteredUsers.length > 0 ? (
                      filteredUsers.map(user => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => handleAddAttendee(user.id)}
                          className={`w-full text-left px-4 py-2 hover:bg-opacity-50 ${
                            attendeeIds.includes(user.id)
                              ? isDarkMode 
                                ? 'bg-blue-900 bg-opacity-30 text-blue-300'
                                : 'bg-blue-50 text-blue-700'
                              : isDarkMode
                                ? 'hover:bg-[#2a3544] text-white'
                                : 'hover:bg-gray-100 text-gray-900'
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="font-medium">{user.full_name || `${user.first_name} ${user.last_name}`}</span>
                            <span className="text-xs opacity-75">
                              {user.username} • {user.email} • {user.role}
                            </span>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className={`p-3 text-center ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                        No users found matching "{searchQuery}"
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Selected Attendees */}
              {attendeeIds.length > 0 && (
                <div className={`p-4 rounded-lg border ${
                  isDarkMode ? 'bg-[#0f1621] border-[#2a3544]' : 'bg-[#f8f9fa] border-[#e5e7eb]'
                }`}>
                  <div className="flex flex-wrap gap-2">
                    {attendeeIds.map(userId => {
                      const user = getAttendeeById(userId);
                      return (
                        <div
                          key={userId}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
                            isDarkMode ? 'bg-[#1a2332] text-white' : 'bg-white text-[#1a1a1a]'
                          } border ${isDarkMode ? 'border-[#2a3544]' : 'border-gray-300'}`}
                        >
                          <span className="text-sm">
                            {user?.full_name || user?.username || `User ${userId}`}
                            {user?.role && <span className="text-xs opacity-75 ml-1">({user.role})</span>}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAttendee(userId)}
                            className={`hover:opacity-70 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              <p className={`text-xs mt-2 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                Selected attendee IDs: [{attendeeIds.join(', ')}]
              </p>
            </div>

            {/* Agenda File */}
            <div>
              <Label className={`mb-2 block ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                Agenda File (Optional - PDF only)
              </Label>
              <div className={`flex items-center gap-3 p-4 rounded-lg border ${
                isDarkMode ? 'bg-[#0f1621] border-[#2a3544]' : 'bg-white border-[#d1d5db]'
              }`}>
                <Button
                  type="button"
                  variant="outline"
                  className={isDarkMode 
                    ? 'border-[#2a3544] text-[#8b94a8] hover:bg-[#1a2332]'
                    : 'border-[#d1d5db] text-[#666666] hover:bg-[#f8f9fa]'
                  }
                  onClick={() => document.getElementById('agenda-file')?.click()}
                >
                  Choose PDF File
                </Button>
                <input
                  id="agenda-file"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                  {agendaFile ? agendaFile.name : 'No file chosen'}
                </span>
                {agendaFile && (
                  <button
                    type="button"
                    onClick={() => setAgendaFile(null)}
                    className="ml-auto hover:opacity-70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                Maximum file size: 10MB. Only PDF files are accepted.
              </p>
            </div>

            {/* Schedule Button */}
            <div className="flex justify-end pt-4">
              <Button
                onClick={handleScheduleMeeting}
                disabled={isSubmitting}
                className="bg-[#2463eb] hover:bg-[#1d4ed8] text-white"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Scheduling...
                  </>
                ) : (
                  '📅 Schedule Meeting'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
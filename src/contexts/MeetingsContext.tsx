import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { meetingsService, Meeting as ApiMeeting, CreateMeetingData } from '../services/meetings';

// Transform API meeting to frontend meeting structure
const transformApiMeetingToFrontend = (apiMeeting: any) => {
  // Handle time format conversion: "HH:MM:SS" from backend to "HH:MM" for display
  const time = apiMeeting.time ? 
    apiMeeting.time.split(':').slice(0, 2).join(':') : 
    '00:00';
  
  return {
    id: apiMeeting.id?.toString(),
    title: apiMeeting.title || 'No Title',
    date: apiMeeting.date || '',
    time: time,
    location: apiMeeting.location || '', // Not in backend model but kept for compatibility
    duration: '60', // Default
    attendees: apiMeeting.attendees?.map((attendee: any) => 
      attendee.full_name || `${attendee.first_name || ''} ${attendee.last_name || ''}`.trim() || attendee.username || 'Unknown User'
    ) || [],
    attendee_ids: apiMeeting.attendees?.map((attendee: any) => attendee.id) || [],
    agendaFile: apiMeeting.agenda,
    createdAt: new Date(apiMeeting.created_at || Date.now()),
    _apiData: apiMeeting
  };
};

// Transform frontend meeting data to API format
const transformFrontendToApiMeeting = (data: any): any => {
  // Use exact format from successful meeting
  const date = data.date; // Should already be YYYY-MM-DD from date input
  
  // Ensure time is exactly HH:MM (no seconds!)
  let time = data.time || '09:00';
  
  // Parse and format time to HH:MM
  const timeParts = time.split(':');
  if (timeParts.length >= 2) {
    // Already HH:MM or HH:MM:SS, ensure 2 digits
    const hours = timeParts[0].padStart(2, '0');
    const minutes = timeParts[1].padStart(2, '0');
    time = `${hours}:${minutes}`; // No seconds!
  } else if (timeParts.length === 1) {
    // H, add minutes
    const hours = timeParts[0].padStart(2, '0');
    time = `${hours}:00`;
  }
  
  // Debug: log the exact format
  console.log('Formatted for backend:', {
    date,
    time,
    isDateValid: /^\d{4}-\d{2}-\d{2}$/.test(date),
    isTimeValid: /^\d{2}:\d{2}$/.test(time), // HH:MM format
    dateObj: new Date(`${date}T${time}:00`), // Add seconds for Date object
    isValidDate: !isNaN(new Date(`${date}T${time}:00`).getTime())
  });
  
  // Check if date is valid
  const dateObj = new Date(`${date}T${time}:00`);
  if (isNaN(dateObj.getTime())) {
    throw new Error('Invalid date or time format');
  }
  
  // Check if date is in the future
  const now = new Date();
  if (dateObj <= now) {
    console.warn('Meeting date is not in the future:', dateObj);
    // Still send it, but backend will validate
  }
  
  return {
    title: data.title || 'Untitled Meeting',
    date: date,
    time: time, // HH:MM format, no seconds
    attendee_ids: data.attendee_ids || [], // Array of user IDs
    agenda: data.agendaFile // File object
  };
 };

 export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  duration: string;
  attendees: string[];
  agendaFile?: string;
  createdAt: Date;
  _apiData?: any; // Store original API data for reference
}

interface MeetingsContextType {
  meetings: Meeting[];
  upcomingMeetings: Meeting[];
  pastMeetings: Meeting[];
  isLoading: boolean;
  pagination: {
    page: number;
    pages: number;
    per_page: number;
    total: number;
    has_next: boolean;
    has_prev: boolean;
  } | null;
  addMeeting: (meeting: Omit<Meeting, 'id' | 'createdAt' | '_apiData'>) => Promise<Meeting>;
  updateMeeting: (id: string, meeting: Partial<Meeting>) => Promise<void>;
  deleteMeeting: (id: string) => Promise<void>;
  refreshMeetings: () => Promise<void>;
  fetchMeetingsWithParams: (params?: any) => Promise<void>;
}

const MeetingsContext = createContext<MeetingsContextType | undefined>(undefined);

export function MeetingsProvider({ children }: { children: ReactNode }) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMeetings = async (params?: any) => {
  try {
    setIsLoading(true);
    
    // Call the service - it returns response.data which is { data: {...}, success: true }
    const response = await meetingsService.getAllMeetings(params);
    
    console.log('API Response for meetings:', response);
    
    // The response is already { data: {...}, success: true }
    // Extract the nested data
    const responseData = response; // This is { data: {...}, success: true }
    const nestedData = responseData?.data; // This is { items: [...], pagination: {...} }
    const meetingsArray = nestedData?.items; // This is the actual array of meetings
    
    console.log('Extracted data:', {
      responseData,
      nestedData,
      meetingsArray,
      hasItems: Array.isArray(meetingsArray),
      itemCount: meetingsArray?.length
    });
    
    if (Array.isArray(meetingsArray)) {
      // Transform API meetings to frontend format
      const transformedMeetings = meetingsArray.map(transformApiMeetingToFrontend);
      console.log('Transformed meetings:', transformedMeetings);
      setMeetings(transformedMeetings);
      
      // Save pagination info if available
      if (nestedData?.pagination) {
        setPagination(nestedData.pagination);
      }
      
      // Save to localStorage as backup
      localStorage.setItem('rsdd-meetings', JSON.stringify(transformedMeetings));
    } else {
      console.warn('No meetings array found in API response, using fallback');
      
      // Fallback to localStorage
      const stored = localStorage.getItem('rsdd-meetings');
      if (stored) {
        const storedMeetings = JSON.parse(stored);
        setMeetings(storedMeetings);
      }
    }
    
  } catch (error) {
    console.error('Failed to fetch meetings from API:', error);
    
    // Fallback to localStorage
    try {
      const stored = localStorage.getItem('rsdd-meetings');
      if (stored) {
        const storedMeetings = JSON.parse(stored);
        setMeetings(storedMeetings);
      }
    } catch (localStorageError) {
      console.error('Failed to load from localStorage:', localStorageError);
    }
  } finally {
    setIsLoading(false);
  }
 };

  // Alias function for external use
  const fetchMeetingsWithParams = async (params?: any) => {
    await fetchMeetings(params);
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  // Filter upcoming meetings (meetings with dates in the future or today)
  const upcomingMeetings = meetings.filter(meeting => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const meetingDate = new Date(meeting.date);
    meetingDate.setHours(0, 0, 0, 0);
    return meetingDate >= today;
  }).sort((a, b) => {
    const dateA = new Date(a.date + ' ' + a.time);
    const dateB = new Date(b.date + ' ' + b.time);
    return dateA.getTime() - dateB.getTime();
  });

  // Filter past meetings
  const pastMeetings = meetings.filter(meeting => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const meetingDate = new Date(meeting.date);
    meetingDate.setHours(0, 0, 0, 0);
    return meetingDate < today;
  }).sort((a, b) => {
    const dateA = new Date(a.date + ' ' + a.time);
    const dateB = new Date(b.date + ' ' + b.time);
    return dateB.getTime() - dateA.getTime();
  });

  const addMeeting = async (meetingData: any): Promise<Meeting> => {
    try {
      // Transform frontend data to API format
      const apiData = transformFrontendToApiMeeting(meetingData);
      
      console.log('Sending to backend:', apiData);
      
      // Create FormData as backend expects
      const formData = new FormData();
      formData.append('title', apiData.title);
      formData.append('date', apiData.date);
      formData.append('time', apiData.time);
      
      // Add attendee_ids[] as separate form values
      if (apiData.attendee_ids && Array.isArray(apiData.attendee_ids)) {
        apiData.attendee_ids.forEach((id: number) => {
          formData.append('attendee_ids[]', id.toString());
        });
      }
      
      // Add agenda file if present
      if (apiData.agenda && apiData.agenda instanceof File) {
        formData.append('agenda', apiData.agenda);
      }
      
      // Use the meetingsService directly with FormData
      const response = await meetingsService.createMeeting(apiData);
      
      // Extract the meeting data from the response
      // Backend returns: { success: true, data: {...}, message: "..." }
      const responseData = response.data;
      const createdMeeting = responseData?.data || responseData;
      
      if (!createdMeeting) {
        throw new Error('No meeting data returned from server');
      }
      
      // Add the new meeting to state
      const newMeeting = transformApiMeetingToFrontend(createdMeeting);
      setMeetings(prev => [...prev, newMeeting]);
      
      // Also save to localStorage as backup
      const updatedMeetings = [...meetings, newMeeting];
      localStorage.setItem('rsdd-meetings', JSON.stringify(updatedMeetings));
      
      return newMeeting;
      
    } catch (error: any) {
      console.error('Failed to create meeting via API:', error);
      
      // Show detailed error
      const serverError = error.response?.data;
      if (serverError) {
        console.error('Server error:', serverError);
        
        // Try to extract validation errors
        if (serverError.errors) {
          const errorMessages = Object.entries(serverError.errors)
            .filter(([_, value]) => value)
            .map(([field, message]) => `${field}: ${message}`)
            .join(', ');
          
          throw new Error(errorMessages || serverError.message);
        }
        
        throw new Error(serverError.message || 'Failed to create meeting');
      }
      
      throw error;
    }
  };

  const updateMeeting = async (id: string, updates: Partial<Meeting>) => {
    try {
      // Update via API
      const meetingId = parseInt(id);
      const apiUpdates: any = {};
      
      if (updates.title) apiUpdates.title = updates.title;
      if (updates.date) apiUpdates.date = updates.date;
      if (updates.time) apiUpdates.start_time = updates.time;
      if (updates.location) apiUpdates.location = updates.location;
      
      await meetingsService.updateMeeting(meetingId, apiUpdates);
      
      // Update local state
      setMeetings(prev => 
        prev.map(m => m.id === id ? { ...m, ...updates } : m)
      );
      
      // Update localStorage
      const updatedMeetings = meetings.map(m => m.id === id ? { ...m, ...updates } : m);
      localStorage.setItem('rsdd-meetings', JSON.stringify(updatedMeetings));
      
    } catch (error) {
      console.error('Failed to update meeting via API, falling back to localStorage:', error);
      
      // Fallback to localStorage
      setMeetings(prev => 
        prev.map(m => m.id === id ? { ...m, ...updates } : m)
      );
      localStorage.setItem('rsdd-meetings', JSON.stringify(meetings));
    }
  };

  const deleteMeeting = async (id: string) => {
    try {
      const meetingId = parseInt(id);
      await meetingsService.deleteMeeting(meetingId);
      
      setMeetings(prev => prev.filter(m => m.id !== id));
      
      const updatedMeetings = meetings.filter(m => m.id !== id);
      localStorage.setItem('rsdd-meetings', JSON.stringify(updatedMeetings));
      
    } catch (error) {
      console.error('Failed to delete meeting via API, falling back to localStorage:', error);
      
      // Fallback to localStorage
      const updatedMeetings = meetings.filter(m => m.id !== id);
      setMeetings(updatedMeetings);
      localStorage.setItem('rsdd-meetings', JSON.stringify(updatedMeetings));
    }
  };

  const refreshMeetings = async () => {
    await fetchMeetings();
  };

  return (
    <MeetingsContext.Provider value={{ 
      meetings, 
      upcomingMeetings,
      pastMeetings,
      isLoading, 
      pagination,
      addMeeting, 
      updateMeeting, 
      deleteMeeting,
      refreshMeetings,
      fetchMeetingsWithParams
    }}>
      {children}
    </MeetingsContext.Provider>
  );
}

export function useMeetings() {
  const context = useContext(MeetingsContext);
  if (!context) {
    throw new Error('useMeetings must be used within MeetingsProvider');
  }
  return context;
}
// src/services/meetings.ts
import api from './api';

export interface Meeting {
  id: number;
  title: string;
  date: string; // "2026-01-30"
  time: string; // "17:00:00"
  agenda: string | null;
  created_at: string;
  updated_at: string;
  datetime: string; // "2026-01-30T17:00:00"
  google_event_id: string | null;
  has_agenda: boolean;
  is_past: boolean;
  is_upcoming: boolean;
  is_synced: boolean;
  attendee_count: number;
  attendees: Array<{
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    username: string;
    role: string;
  }>;
}

export interface CreateMeetingData {
  title: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM:SS" (with seconds!)
  attendee_ids: number[]; // Array of user IDs
  agenda?: File; // Optional file
}

export interface UpdateMeetingData {
  title?: string;
  date?: string;
  time?: string;
  attendee_ids?: number[];
  agenda?: File;
}

export const meetingsService = {
  // Get all meetings with filters
  getAllMeetings: async (params?: {
    page?: number;
    per_page?: number;
    search?: string;
    upcoming?: boolean;
    past?: boolean;
    sort_by?: string;
    order?: 'asc' | 'desc';
  }) => {
    const response = await api.get('/meetings', { params });
    return response.data;
  },

  // Get meeting by ID
  getMeeting: async (id: number) => {
    const response = await api.get(`/meetings/${id}`);
    return response.data;
  },

  // Create a new meeting - UPDATED with better error handling
  createMeeting: async (data: CreateMeetingData) => {
    try {
      console.log('Creating meeting with data:', data);
      
      // Validate required fields
      if (!data.title || !data.date || !data.time) {
        throw new Error('Title, date, and time are required');
      }
      
      // Validate attendee_ids
      if (!data.attendee_ids || !Array.isArray(data.attendee_ids) || data.attendee_ids.length === 0) {
        throw new Error('At least one attendee is required');
      }
      
      // Validate time format is HH:MM (no seconds!)
      const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(data.time)) {
        throw new Error('Time must be in HH:MM format (e.g., "14:30")');
      }
      
      const formData = new FormData();
      
      // REQUIRED fields
      formData.append('title', data.title.trim());
      formData.append('date', data.date);
      formData.append('time', data.time); // Must be HH:MM format
      
      // Validate and add attendee_ids[]
      data.attendee_ids.forEach((id, index) => {
        if (typeof id !== 'number' || id <= 0) {
          throw new Error(`Invalid attendee ID at index ${index}: ${id}`);
        }
        formData.append('attendee_ids[]', id.toString());
      });
      
      // OPTIONAL: agenda file
      if (data.agenda) {
        if (!(data.agenda instanceof File)) {
          throw new Error('Agenda must be a File object');
        }
        // Check file type
        if (data.agenda.type !== 'application/pdf' && !data.agenda.name.toLowerCase().endsWith('.pdf')) {
          throw new Error('Agenda file must be a PDF');
        }
        formData.append('agenda', data.agenda);
      }
      
      // Debug: Log FormData entries
      console.log('FormData entries:');
      for (let [key, value] of formData.entries()) {
        if (value instanceof File) {
          console.log(key, `File: ${value.name} (${value.type}, ${value.size} bytes)`);
        } else {
          console.log(key, value);
        }
      }
      
      const response = await api.post('/meetings', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('Meeting created successfully:', response.data);
      return response;
      
    } catch (error: any) {
      console.error('Failed to create meeting:', {
        error: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      
      // If we have a response from the server, include it in the error
      if (error.response?.data) {
        const serverError = new Error(
          `Server error (${error.response.status}): ${JSON.stringify(error.response.data)}`
        );
        (serverError as any).response = error.response.data;
        throw serverError;
      }
      
      throw error;
    }
  },


  // Update meeting
  updateMeeting: async (id: number, data: UpdateMeetingData) => {
    try {
      const formData = new FormData();
      
      if (data.title) formData.append('title', data.title.trim());
      if (data.date) formData.append('date', data.date);
      if (data.time) formData.append('time', data.time);
      
      if (data.attendee_ids && Array.isArray(data.attendee_ids)) {
        data.attendee_ids.forEach((id) => {
          formData.append('attendee_ids[]', id.toString());
        });
      }
      
      if (data.agenda) {
        formData.append('agenda', data.agenda);
      }
      
      const response = await api.put(`/meetings/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error: any) {
      console.error('Failed to update meeting:', error.response?.data || error.message);
      throw error;
    }
  },

  // Delete meeting
  deleteMeeting: async (id: number) => {
    const response = await api.delete(`/meetings/${id}`);
    return response.data;
  },

  // Get upcoming meetings
  getUpcomingMeetings: async (limit?: number) => {
    const response = await api.get('/meetings/upcoming', {
      params: { limit }
    });
    return response.data;
  },

  // Get past meetings
  getPastMeetings: async (limit?: number) => {
    const response = await api.get('/meetings/past', {
      params: { limit }
    });
    return response.data;
  },

  // Add attendees to meeting
  addAttendees: async (meetingId: number, attendeeIds: number[]) => {
    const response = await api.post(`/meetings/${meetingId}/attendees`, {
      attendee_ids: attendeeIds
    });
    return response.data;
  },

  // Remove attendee from meeting
  removeAttendee: async (meetingId: number, userId: number) => {
    const response = await api.delete(`/meetings/${meetingId}/attendees/${userId}`);
    return response.data;
  },

  // Download agenda
  downloadAgenda: async (meetingId: number) => {
    const response = await api.get(`/meetings/${meetingId}/agenda`, {
      responseType: 'blob'
    });
    return response.data;
  },
};
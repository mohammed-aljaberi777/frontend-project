import api from './api';

export interface ProfileData {
  // User table fields
  first_name?: string;
  last_name?: string;
  email?: string;
  
  // Profile fields (nested object)
  profile?: {
    address?: string;
    academic_department?: string | null;
    administrative_department?: string | null;
    university?: string;
    // REMOVE email from here
  };
}

// Helper function to extract data from response
const extractData = (response: any) => {
  if (response.success && response.data !== undefined) {
    return response.data;
  }
  return response;
};

export const profileService = {
  getProfile: async () => {
    const response = await api.get('/profile');
    return extractData(response.data);
  },

  updateProfile: async (data: ProfileData) => {
    console.log('profileService: Update data:', data);
    
    // Send exactly what backend expects
    const response = await api.put('/profile', data);
    console.log('profileService: Response:', response.data);
    
    return extractData(response.data);
  },

  uploadProfilePicture: async (file: File) => {
    const formData = new FormData();
    formData.append('picture', file);
    
    const response = await api.post('/profile/picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return extractData(response.data);
  },

  deleteProfilePicture: async () => {
    const response = await api.delete('/profile/picture');
    return extractData(response.data);
  },
};
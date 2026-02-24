import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/auth';
import { profileService } from '../services/profile';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  username: string;
  first_name?: string;
  last_name?: string;
  role: string;
  university: string;
  department: string;
  phone: string;
  address: string;
  profileImage: string | null;
  academicDepartment: string;
  administrativeDepartment: string;
  is_active: boolean;
  profile?: {
    id: number;
    email: string;
    phone?: string;
    address?: string;
    academic_department?: string;
    administrative_department?: string;
  };
}

interface UserContextType {
  userProfile: UserProfile | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<UserProfile>;
  uploadProfileImage: (file: File) => Promise<void>;
  deleteProfileImage: () => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  refreshProfile: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const userData = await authService.getCurrentUser();
          const profile = transformBackendUserToProfile(userData);
          setUserProfile(profile);
        } catch (error) {
          console.error('Failed to load user:', error);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
      }
      setIsLoading(false);
    };

    loadUser();
  }, []);

  const transformBackendUserToProfile = (backendUser: any): UserProfile => {
    const userData = backendUser.data || backendUser;
    const profileData = userData.profile || {};
    
    return {
      id: userData.id,
      username: userData.username,
      email: userData.email,
      name: userData.full_name || `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || userData.username,
      first_name: userData.first_name,
      last_name: userData.last_name,
      role: profileData.role || (userData.is_superuser ? 'admin' : userData.is_staff ? 'dean' : 'director'),
      university: profileData.university || 'final',
      department: profileData.academic_department || 'Computer Science',
      address: profileData.address || '',
      profileImage: profileData.profile_picture || null,
      academicDepartment: profileData.academic_department || 'none',
      administrativeDepartment: profileData.administrative_department || 'none',
      is_active: userData.is_active,
      profile: profileData
    };
  };

  const login = async (username: string, password: string) => {
    const response = await authService.login({ username, password });
    
    localStorage.setItem('access_token', response.access_token);
    localStorage.setItem('refresh_token', response.refresh_token);
    
    const profile = transformBackendUserToProfile(response.user);
    setUserProfile(profile);
    
    localStorage.setItem('user', JSON.stringify({
      id: response.user.id,
      username: response.user.username,
      email: response.user.email,
      name: profile.name,
      role: profile.role
    }));
  };

  const logout = () => {
    authService.logout();
    setUserProfile(null);
  };

  // In UserContext.tsx, update the updateProfile function:

const updateProfile = async (updates: Partial<UserProfile>): Promise<UserProfile> => {
  if (!userProfile) throw new Error('No user profile found');

  try {
    console.log('UserContext: Updates to process:', updates);
    
    // Prepare payload for backend
    const payload: any = {};
    const profileUpdates: any = {};
    let hasProfileUpdates = false;
    
    // User fields (direct fields)
    if (updates.first_name !== undefined) payload.first_name = updates.first_name;
    if (updates.last_name !== undefined) payload.last_name = updates.last_name;
    
    // Profile fields (nested object)
    if (updates.address !== undefined) {
      profileUpdates.address = updates.address;
      hasProfileUpdates = true;
    }
    if (updates.academicDepartment !== undefined) {
      profileUpdates.academic_department = updates.academicDepartment === 'none' ? null : updates.academicDepartment;
      hasProfileUpdates = true;
    }
    if (updates.administrativeDepartment !== undefined) {
      profileUpdates.administrative_department = updates.administrativeDepartment === 'none' ? null : updates.administrativeDepartment;
      hasProfileUpdates = true;
    }
    if (updates.university !== undefined) {
      profileUpdates.university = updates.university;
      hasProfileUpdates = true;
    }
    
    if (hasProfileUpdates) {
      payload.profile = profileUpdates;
    }
    
    console.log('UserContext: Sending payload to backend:', payload);
    
    // Send update to backend
    const response = await profileService.updateProfile(payload);
    console.log('UserContext: Backend response:', response);
    
    // Immediately update local state for better UX
    const updatedProfile = {
      ...userProfile,
      ...updates,
      // Ensure nested profile object is also updated
      profile: userProfile.profile ? {
        ...userProfile.profile,
        address: updates.address !== undefined ? updates.address : userProfile.profile.address,
        academic_department: updates.academicDepartment !== undefined ? 
          (updates.academicDepartment === 'none' ? null : updates.academicDepartment) : 
          userProfile.profile.academic_department,
        administrative_department: updates.administrativeDepartment !== undefined ? 
          (updates.administrativeDepartment === 'none' ? null : updates.administrativeDepartment) : 
          userProfile.profile.administrative_department,
        university: updates.university !== undefined ? updates.university : userProfile.profile.university,
      } : undefined
    };
    
    setUserProfile(updatedProfile);
    
    // Also trigger a refresh to get the latest from server
    setTimeout(() => {
      refreshProfile();
    }, 100);
    
    return updatedProfile;
  } catch (error) {
    console.error('Failed to update profile:', error);
    throw error;
  }
 };

  const uploadProfileImage = async (file: File) => {
    try {
      console.log('Uploading profile image:', file.name);
      const response = await profileService.uploadProfilePicture(file);
      console.log('Upload response:', response);
      
      // Refresh profile to get updated image URL
      await refreshProfile();
    } catch (error) {
      console.error('Failed to upload profile image:', error);
      throw error;
    }
  };

  const deleteProfileImage = async () => {
    try {
      console.log('Deleting profile image');
      const response = await profileService.deleteProfilePicture();
      console.log('Delete response:', response);
      
      // Update local state
      setUserProfile(prev => prev ? { ...prev, profileImage: null } : null);
    } catch (error) {
      console.error('Failed to delete profile image:', error);
      throw error;
    }
  };

  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    try {
      console.log('Changing password');
      await authService.changePassword({
        current_password: oldPassword,
        new_password: newPassword
      });
      return true;
    } catch (error) {
      console.error('Failed to change password:', error);
      return false;
    }
  };

  const refreshProfile = async () => {
    if (!userProfile) return;
    
    try {
      console.log('Refreshing profile');
      const userData = await authService.getCurrentUser();
      const profile = transformBackendUserToProfile(userData);
      setUserProfile(profile);
      console.log('Profile refreshed:', profile);
    } catch (error) {
      console.error('Failed to refresh profile:', error);
      throw error;
    }
  };

  return (
    <UserContext.Provider
      value={{
        userProfile,
        isLoading,
        login,
        logout,
        updateProfile,
        uploadProfileImage,
        deleteProfileImage,
        changePassword,
        refreshProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}
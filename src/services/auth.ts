import api from './api';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    is_active: boolean;
    is_staff: boolean;
    is_superuser: boolean;
    profile?: any;
  };
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// Helper function to extract data from response
const extractData = (response: any) => {
  // Handle both wrapped and unwrapped responses
  if (response.success && response.data !== undefined) {
    return response.data;
  }
  return response;
};

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/auth/login', data);
    return extractData(response.data);
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return extractData(response.data);
  },

  refreshToken: async (refreshToken: string) => {
    const response = await api.post('/auth/refresh', {
      refresh_token: refreshToken
    });
    return extractData(response.data);
  },

  changePassword: async (data: ChangePasswordRequest) => {
    const response = await api.put('/auth/change-password', data);
    return extractData(response.data);
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }
};
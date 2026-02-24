import api from './api';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  profile?: {
    id: number;
    email: string;
    phone?: string;
    address?: string;
    academic_department?: string;
    administrative_department?: string;
    department_id?: number;
    title_id?: number;
  };
  created_at: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role: string;
  department_id?: number;
  title_id?: number;
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  is_active?: boolean;
}

export interface UserFilters {
  page?: number;
  per_page?: number;
  search?: string;
  role?: string;
  is_active?: boolean;
  sort_by?: string;
  order?: 'asc' | 'desc';
}

// Helper function to extract data from response
const extractData = (response: any) => {
  // Handle both wrapped and unwrapped responses
  if (response.success && response.data !== undefined) {
    return response.data;
  }
  return response;
};

export const usersService = {
  getUsers: async (filters: UserFilters = {}) => {
    const response = await api.get('/users', { params: filters });
    return extractData(response.data);
  },

  getUser: async (id: number) => {
    const response = await api.get(`/users/${id}`);
    return extractData(response.data);
  },

  createUser: async (data: CreateUserRequest) => {
    const response = await api.post('/users', data);
    return extractData(response.data);
  },

  updateUser: async (id: number, data: UpdateUserRequest) => {
    const response = await api.put(`/users/${id}`, data);
    return extractData(response.data);
  },

  deleteUser: async (id: number) => {
    const response = await api.delete(`/users/${id}`);
    return extractData(response.data);
  },

  searchUsers: async (query: string) => {
    const response = await api.get('/users/search', { params: { q: query } });
    return extractData(response.data);
  }
};
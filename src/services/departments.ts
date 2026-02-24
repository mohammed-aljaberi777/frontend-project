import api from './api';

export interface Department {
  id: number;
  name: string;
}

export interface Title {
  id: number;
  name: string;
}

// Helper function to extract data from response
const extractData = (response: any) => {
  // Handle both wrapped and unwrapped responses
  if (response.success && response.data !== undefined) {
    return response.data;
  }
  return response;
};

export const departmentsService = {
  getFaculties: async () => {
    const response = await api.get('/departments/faculties');
    return extractData(response.data);
  },

  getAcademicDepartments: async (facultyId?: number) => {
    const response = await api.get('/departments/academic-departments', {
      params: { faculty_id: facultyId }
    });
    return extractData(response.data);
  },

  getAdminCategories: async () => {
    const response = await api.get('/departments/admin-categories');
    return extractData(response.data);
  },

  getAdministrativeDepartments: async (categoryId?: number) => {
    const response = await api.get('/departments/administrative-departments', {
      params: { category_id: categoryId }
    });
    return extractData(response.data);
  },

  getTitles: async () => {
    const response = await api.get('/departments/titles');
    return extractData(response.data);
  }
};
import axiosInstance from './axiosConfig';

export const reportCardApi = {
  getMeta: () => axiosInstance.get('/report-cards/meta'),
  getClass: (params) => axiosInstance.get('/report-cards', { params }),
  getStudent: (studentId, params) => axiosInstance.get(`/report-cards/student/${studentId}`, { params }),
  saveStudent: (studentId, data) => axiosInstance.put(`/report-cards/student/${studentId}`, data),
  publish: (data) => axiosInstance.post('/report-cards/publish', data),
};

export const noticeApi = {
  getAll: (params) => axiosInstance.get('/notices', { params }),
  create: (data) => axiosInstance.post('/notices', data),
  update: (id, data) => axiosInstance.put(`/notices/${id}`, data),
  delete: (id) => axiosInstance.delete(`/notices/${id}`),
};

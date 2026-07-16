import api from './api';

const BASE_PATH = '/transit-providers';

const transportService = {
    getAllTransports: (params = {}) => api.get(BASE_PATH, { params }),
    getTransportById: (id) => api.get(`${BASE_PATH}/${id}`),
    createTransport: (data) => api.post(BASE_PATH, data),
    updateTransport: (id, data) => api.put(`${BASE_PATH}/${id}`, data),
    deleteTransport: (id) => api.delete(`${BASE_PATH}/${id}`),
};
export default transportService;

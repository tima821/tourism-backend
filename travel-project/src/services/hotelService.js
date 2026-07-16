// src/services/hotelService.js
import api from './api';

const BASE_PATH = '/lodgings';

const hotelService = {
  getAllHotels: async (params = {}) => {
    const response = await api.get(BASE_PATH, { params });
    return response.data;
  },

  getHotelById: async (id) => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  createHotel: async (hotelData) => {
    const response = await api.post(BASE_PATH, hotelData);
    return response.data;
  },

  updateHotel: async (id, hotelData) => {
    const response = await api.put(`${BASE_PATH}/${id}`, hotelData);
    return response.data;
  },

  deleteHotel: async (id) => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};

export default hotelService;

import api from './client.js';

export const getDeals = (params) => api.get('/deals', { params }).then(r => r.data);
export const getDeal = (id) => api.get(`/deals/${id}`).then(r => r.data);
export const createDeal = (data) => api.post('/deals', data).then(r => r.data);
export const updateDeal = (id, data) => api.put(`/deals/${id}`, data).then(r => r.data);
export const updateDealStage = (id, stage) => api.patch(`/deals/${id}/stage`, { stage }).then(r => r.data);
export const deleteDeal = (id) => api.delete(`/deals/${id}`);

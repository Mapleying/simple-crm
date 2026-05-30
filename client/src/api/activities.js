import api from './client.js';

export const getActivities = (params) => api.get('/activities', { params }).then(r => r.data);
export const createActivity = (data) => api.post('/activities', data).then(r => r.data);
export const updateActivity = (id, data) => api.put(`/activities/${id}`, data).then(r => r.data);
export const deleteActivity = (id) => api.delete(`/activities/${id}`);

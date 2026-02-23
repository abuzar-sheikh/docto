import api from '../config/api';

/**
 * GET /doctors/profile/me - Get my doctor profile
 */
export const getMyProfile = () => api.get('/doctors/profile/me').then((res) => res.data);

/**
 * POST /doctors/profile - Create doctor profile
 */
export const createProfile = (data) => api.post('/doctors/profile', data).then((res) => res.data);

/**
 * PATCH /doctors/profile - Update doctor profile
 */
export const updateProfile = (data) => api.patch('/doctors/profile', data).then((res) => res.data);

/**
 * GET /doctors/availability/me - Get my availability
 */
export const getMyAvailability = () => api.get('/doctors/availability/me').then((res) => res.data);

/**
 * POST /doctors/availability - Create availability slot
 */
export const createAvailability = (data) => api.post('/doctors/availability', data).then((res) => res.data);

/**
 * PATCH /doctors/availability/:id - Update availability slot
 */
export const updateAvailability = (id, data) => api.patch(`/doctors/availability/${id}`, data).then((res) => res.data);

/**
 * DELETE /doctors/availability/:id - Delete availability slot
 */
export const deleteAvailability = (id) => api.delete(`/doctors/availability/${id}`).then((res) => res.data);

/**
 * GET /appointments/my-appointments - Get my appointments (doctor view)
 */
export const getMyAppointments = (params = {}) =>
  api.get('/appointments/my-appointments', { params }).then((res) => res.data);

/**
 * PATCH /appointments/:id/confirm - Accept (confirm) appointment
 */
export const confirmAppointment = (id) => api.patch(`/appointments/${id}/confirm`).then((res) => res.data);

/**
 * PATCH /appointments/:id/cancel - Reject/cancel appointment
 */
export const cancelAppointment = (id, cancellationReason) =>
  api.patch(`/appointments/${id}/cancel`, { cancellationReason }).then((res) => res.data);

/**
 * PATCH /appointments/:id/complete - Complete appointment with notes
 */
export const completeAppointment = (id, notes) =>
  api.patch(`/appointments/${id}/complete`, { notes }).then((res) => res.data);

/**
 * GET /doctors/patients/:patientId/lab-reports - Get lab reports for a patient
 */
export const getPatientLabReports = (patientId) =>
  api.get(`/doctors/patients/${patientId}/lab-reports`).then((res) => res.data);

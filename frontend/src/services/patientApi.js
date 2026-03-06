import api from "../config/api";

// GET /patients/doctors - List doctors with optional filter

export const getDoctors = (params = {}) => {
  return api.get("/patients/doctors", { params }).then((res) => res.data);
};

// GET /patients/doctors/:id - Get doctor details

export const getDoctorDetails = (id) => {
  return api.get(`/patients/doctors/${id}`).then((res) => res.data);
};

// GET /doctors/:doctorId/availability - Get doctor's availability slots

export const getDoctorAvailability = (doctorId) => {
  return api.get(`/doctors/${doctorId}/availability`).then((res) => res.data);
};

// POST /appointments - Book appointment

export const bookAppointment = (data) => {
  return api.post("/appointments", data).then((res) => res.data);
};

// GET /appointments/my-appointments - Get my appointments

export const getMyAppointments = (params = {}) => {
  return api
    .get("/appointments/my-appointments", { params })
    .then((res) => res.data);
};

// GET /appointments/:id - Get appointment by ID

export const getAppointmentById = (id) => {
  return api.get(`/appointments/${id}`).then((res) => res.data);
};

// PATCH /appointments/:id/cancel - Cancel appointment

export const cancelAppointment = (id, cancellationReason) => {
  return api
    .patch(`/appointments/${id}/cancel`, { cancellationReason })
    .then((res) => res.data);
};

// POST /patients/lab-reports - Upload lab report (multipart)

export const uploadLabReport = (formData) => {
  return api.post("/patients/lab-reports", formData).then((res) => res.data);
};

// GET /patients/lab-reports - Get my lab reports

export const getLabReports = (params = {}) => {
  return api.get("/patients/lab-reports", { params }).then((res) => res.data);
};

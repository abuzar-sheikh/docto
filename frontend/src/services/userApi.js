import api from "../config/api";

// GET /users/me - Get current user profile

export const getMe = () => api.get("/users/me").then((res) => res.data);

// PATCH /users/me - Update current user profile with optional avatar

export const updateMe = (formData) => {
  // formData can be FormData object (with file) or plain object
  const contentType =
    formData instanceof FormData ? undefined : "application/json";
  return api
    .patch("/users/me", formData, {
      headers: contentType ? { "Content-Type": contentType } : {},
    })
    .then((res) => res.data);
};

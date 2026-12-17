import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 8000,
});

export const fetchTasks = async (status = "All", priority = "All") => {
  const params = {};

  if (status && status !== "All") {
    params.status = status;
  }

  if (priority && priority !== "All") {
    params.priority = priority;
  }

  const response = await api.get("/tasks", { params });
  return response.data;
};

export const createTask = async (data) => {
  const response = await api.post("/tasks", data);
  return response.data;
};

export const updateTask = async (id, data) => {
  const response = await api.put(`/tasks/${id}`, data);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export default api;

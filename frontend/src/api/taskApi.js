import apiClient from "./apiClient";

function normalizeTask(task) {
  return {
    id: task.id,
    title: task.title || "",
    description: task.description || "",
    priority: task.priority || "P2",
    completed: Boolean(task.completed),
    dueDate: task.dueDate || "",
    createdAt: task.createdAt || null
  };
}

function toTaskPayload(task) {
  return {
    title: task.title.trim(),
    description: task.description ? task.description.trim() : "",
    priority: task.priority || "P2",
    completed: Boolean(task.completed),
    dueDate: task.dueDate ? task.dueDate : null
  };
}

export async function fetchTasks() {
  const response = await apiClient.get("/tasks");
  const tasks = Array.isArray(response.data) ? response.data : [];
  return tasks.map(normalizeTask).sort((a, b) => a.id - b.id);
}

export async function createTask(task) {
  const response = await apiClient.post("/tasks", toTaskPayload(task));
  return normalizeTask(response.data);
}

export async function updateTaskById(id, task) {
  const response = await apiClient.put(`/tasks/${id}`, toTaskPayload(task));
  return normalizeTask(response.data);
}

export async function deleteTaskById(id) {
  await apiClient.delete(`/tasks/${id}`);
}

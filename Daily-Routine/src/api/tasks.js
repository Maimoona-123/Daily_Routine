// src/api/tasks.js
// Sab task API calls yahan hain
// Token automatically localStorage se uthta hai

const BASE = "http://localhost:5000/api";

// Token header banao
function authHeader() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// ── Sab tasks lo ──
export async function getTasks() {
  const res  = await fetch(`${BASE}/tasks`, { headers: authHeader() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Tasks load nahi huin");
  return data.tasks;
}

// ── Nayi task banao ──
export async function createTask({ text, priority, category, dueDate }) {
  const res  = await fetch(`${BASE}/tasks`, {
    method:  "POST",
    headers: authHeader(),
    body:    JSON.stringify({ text, priority, category, dueDate }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Task nahi bani");
  return data.task;
}

// ── Done/Undone toggle ──
export async function toggleTask(id) {
  const res  = await fetch(`${BASE}/tasks/${id}/toggle`, {
    method:  "PATCH",
    headers: authHeader(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Toggle nahi hua");
  return data.task;
}

// ── Task update karo ──
export async function updateTask(id, fields) {
  const res  = await fetch(`${BASE}/tasks/${id}`, {
    method:  "PATCH",
    headers: authHeader(),
    body:    JSON.stringify(fields),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Update nahi hua");
  return data.task;
}

// ── Task delete karo ──
export async function deleteTask(id) {
  const res  = await fetch(`${BASE}/tasks/${id}`, {
    method:  "DELETE",
    headers: authHeader(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Delete nahi hua");
  return true;
}
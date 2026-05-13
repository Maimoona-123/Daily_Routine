// src/api/goals.js
const BASE = "http://localhost:5000/api";

function h() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };
}

export async function getGoals() {
  const res  = await fetch(`${BASE}/goals`, { headers: h() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data.goals;
}

export async function createGoal(body) {
  const res  = await fetch(`${BASE}/goals`, { method:"POST", headers:h(), body:JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data.goal;
}

export async function updateGoal(id, body) {
  const res  = await fetch(`${BASE}/goals/${id}`, { method:"PATCH", headers:h(), body:JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data.goal;
}

export async function toggleMilestoneAPI(goalId, msId) {
  const res  = await fetch(`${BASE}/goals/${goalId}/milestone/${msId}`, { method:"PATCH", headers:h() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data.goal;
}

export async function deleteGoal(id) {
  const res  = await fetch(`${BASE}/goals/${id}`, { method:"DELETE", headers:h() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return true;
}
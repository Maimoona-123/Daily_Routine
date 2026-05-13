// src/api/journal.js
const BASE = "http://localhost:5000/api/journal";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export async function getEntries() {
  const res = await fetch(BASE, { headers: headers() });
  if (!res.ok) throw new Error((await res.json()).message);
  return (await res.json()).entries;
}

export async function createEntry(data) {
  const res = await fetch(BASE, { method:"POST", headers:headers(), body:JSON.stringify(data) });
  if (!res.ok) throw new Error((await res.json()).message);
  return (await res.json()).entry;
}

export async function updateEntry(id, data) {
  const res = await fetch(`${BASE}/${id}`, { method:"PATCH", headers:headers(), body:JSON.stringify(data) });
  if (!res.ok) throw new Error((await res.json()).message);
  return (await res.json()).entry;
}

export async function deleteEntry(id) {
  const res = await fetch(`${BASE}/${id}`, { method:"DELETE", headers:headers() });
  if (!res.ok) throw new Error((await res.json()).message);
}
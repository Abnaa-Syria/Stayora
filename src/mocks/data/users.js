// Mock accounts, kept in localStorage so a demo sign-up survives a reload.
// MSW handlers run in the page, so localStorage is available here.
const KEY = 'stayora-mock-users'

const DEMO = [{ id: 'u1', name: 'Demo Traveler', email: 'demo@stayora.com', phone: '+966500000000', avatar: null }]

export function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? DEMO
  } catch {
    return DEMO
  }
}

export function saveUsers(users) {
  localStorage.setItem(KEY, JSON.stringify(users))
}

export function findUser(channel, value) {
  const v = channel === 'email' ? value.trim().toLowerCase() : value
  return loadUsers().find((u) => (channel === 'email' ? u.email?.toLowerCase() === v : u.phone === v))
}

export function updateUser(id, patch) {
  const users = loadUsers().map((u) => (u.id === id ? { ...u, ...patch } : u))
  saveUsers(users)
  return users.find((u) => u.id === id)
}

export function deleteUser(id) {
  saveUsers(loadUsers().filter((u) => u.id !== id))
}

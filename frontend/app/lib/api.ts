const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ detail: "Something went wrong" }));
    throw new Error(errorBody.detail || "Request failed");
  }

  return res.json();
}

// ---------- AUTH ----------
export function signup(username: string, password: string) {
  return request("/signup", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function login(username: string, password: string) {
  const data = await request("/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  localStorage.setItem("token", data.access_token);
  return data;
}

export function logout() {
  localStorage.removeItem("token");
}

// ---------- EXPENSES ----------
export function getExpenses() {
  return request("/expenses");
}
export function addExpense(amount: number, category: string, note?: string) {
  return request("/expenses", {
    method: "POST",
    body: JSON.stringify({ amount, category, note }),
  });
}

// ---------- INCOME ----------
export function getIncome() {
  return request("/income");
}
export function addIncome(amount: number, note?: string) {
  return request("/income", {
    method: "POST",
    body: JSON.stringify({ amount, note }),
  });
}

// ---------- GOAL ----------
export function getGoal() {
  return request("/goal");
}
export function updateGoal(name?: string, target?: number) {
  return request("/goal", {
    method: "PUT",
    body: JSON.stringify({ name, target }),
  });
}
export function addToGoal(amount: number) {
  return request("/goal/add", {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
}

// ---------- EXPENSES (edit/delete) ----------
export function updateExpense(id: number, amount: number, category: string, note?: string) {
  return request(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify({ amount, category, note }),
  });
}

export function deleteExpense(id: number) {
  return request(`/expenses/${id}`, {
    method: "DELETE",
  });
}

// ---------- INCOME (edit/delete) ----------
export function updateIncome(id: number, amount: number, note?: string) {
  return request(`/income/${id}`, {
    method: "PUT",
    body: JSON.stringify({ amount, note }),
  });
}

export function deleteIncome(id: number) {
  return request(`/income/${id}`, {
    method: "DELETE",
  });
}
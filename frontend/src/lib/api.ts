import type {
  Address,
  AuthResponse,
  Category,
  MenuItem,
  Order,
  OrderStatus,
  OrderType,
  PaginatedMenuItems,
  Reservation,
  ReservationStatus,
  UserProfile,
} from "./types";

// Works from both Server Components (fetching menu/categories) and Client
// Components (login, checkout, etc.) — same base URL either way, since the
// backend is a separate server, not a Next.js API route.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

/** Thrown by apiFetch so callers can show the backend's real error message. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiErrorBody {
  message?: string | string[];
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  // 204 No Content has no body to parse (DELETE endpoints) — everything
  // else (success or error) comes back as JSON from this API.
  const body: unknown =
    res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    const errorBody = body as ApiErrorBody | null;
    // class-validator errors come back as a string[] (one message per
    // failed rule) — join them into one readable sentence for display.
    const message = Array.isArray(errorBody?.message)
      ? errorBody.message.join(", ")
      : (errorBody?.message ?? "Something went wrong. Please try again.");
    throw new ApiError(res.status, message);
  }

  return body as T;
}

function authHeader(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

// ---------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------

export const getCategories = () => apiFetch<Category[]>("/categories");

// limit=100 fetches "everything" in one page — fine for a single small
// restaurant menu. A bigger menu would need real pagination in the UI.
export const getMenuItems = () =>
  apiFetch<PaginatedMenuItems>("/menu?limit=100");

// ---- Admin: menu items (all admin-only on the backend) ----

export interface MenuItemInput {
  name: string;
  description?: string;
  price: number;
  image?: string;
  available?: boolean;
  tags?: string[];
  spiceLevel?: number;
  prepTimeMinutes?: number;
  badge?: string;
  categoryId: number;
}

export const createMenuItem = (token: string, input: MenuItemInput) =>
  apiFetch<MenuItem>("/menu", {
    method: "POST",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const updateMenuItem = (
  token: string,
  id: number,
  input: Partial<MenuItemInput>,
) =>
  apiFetch<MenuItem>(`/menu/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const deleteMenuItem = (token: string, id: number) =>
  apiFetch<null>(`/menu/${id}`, {
    method: "DELETE",
    headers: authHeader(token),
  });

// ---- Admin: categories (writes are admin-only on the backend) ----

export interface CategoryInput {
  name: string;
  displayOrder?: number;
}

export const createCategory = (token: string, input: CategoryInput) =>
  apiFetch<Category>("/categories", {
    method: "POST",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const updateCategory = (
  token: string,
  id: number,
  input: Partial<CategoryInput>,
) =>
  apiFetch<Category>(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const deleteCategory = (token: string, id: number) =>
  apiFetch<null>(`/categories/${id}`, {
    method: "DELETE",
    headers: authHeader(token),
  });

// ---------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------

export const register = (input: {
  name: string;
  email: string;
  password: string;
}) =>
  apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const login = (input: { email: string; password: string }) =>
  apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });

// ---------------------------------------------------------------------
// Profile & addresses
// ---------------------------------------------------------------------

export const getProfile = (token: string) =>
  apiFetch<UserProfile>("/users/me", { headers: authHeader(token) });

export const updateProfile = (
  token: string,
  input: { name?: string; phone?: string },
) =>
  apiFetch<UserProfile>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const getAddresses = (token: string) =>
  apiFetch<Address[]>("/users/me/addresses", { headers: authHeader(token) });

export interface AddressInput {
  label: string;
  area: string;
  street: string;
  building: string;
  floor?: string;
  landmark?: string;
  isDefault?: boolean;
}

export const createAddress = (token: string, input: AddressInput) =>
  apiFetch<Address>("/users/me/addresses", {
    method: "POST",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const updateAddress = (
  token: string,
  id: number,
  input: Partial<AddressInput>,
) =>
  apiFetch<Address>(`/users/me/addresses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const deleteAddress = (token: string, id: number) =>
  apiFetch<null>(`/users/me/addresses/${id}`, {
    method: "DELETE",
    headers: authHeader(token),
  });

// ---------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------

export interface CreateOrderInput {
  orderType: OrderType;
  tableNumber?: number;
  addressId?: number;
  contactPhone?: string;
  items: { menuItemId: number; quantity: number }[];
}

export const createOrder = (token: string, input: CreateOrderInput) =>
  apiFetch<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const getMyOrders = (token: string) =>
  apiFetch<Order[]>("/orders/mine", { headers: authHeader(token) });

export const getOrder = (token: string, id: number) =>
  apiFetch<Order>(`/orders/${id}`, { headers: authHeader(token) });

// ---- Admin/staff: every order, not just your own ----

export const getAllOrders = (token: string) =>
  apiFetch<Order[]>("/orders", { headers: authHeader(token) });

export const updateOrderStatus = (
  token: string,
  id: number,
  status: OrderStatus,
) =>
  apiFetch<Order>(`/orders/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
    headers: authHeader(token),
  });

// ---------------------------------------------------------------------
// Reservations
// ---------------------------------------------------------------------

export interface CreateReservationInput {
  date: string;
  time: string;
  partySize: number;
  notes?: string;
}

export const createReservation = (
  token: string,
  input: CreateReservationInput,
) =>
  apiFetch<Reservation>("/reservations", {
    method: "POST",
    body: JSON.stringify(input),
    headers: authHeader(token),
  });

export const getMyReservations = (token: string) =>
  apiFetch<Reservation[]>("/reservations/mine", {
    headers: authHeader(token),
  });

// Shared by a customer cancelling their own pending reservation and
// staff/admin setting any status — the backend enforces who's allowed to
// do which (see ReservationsController), this is just the one HTTP call.
export const updateReservationStatus = (
  token: string,
  id: number,
  status: ReservationStatus,
) =>
  apiFetch<Reservation>(`/reservations/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
    headers: authHeader(token),
  });

export const cancelReservation = (token: string, id: number) =>
  updateReservationStatus(token, id, "cancelled");

// ---- Admin/staff: every reservation, optionally filtered by date ----

export const getAllReservations = (token: string, date?: string) =>
  apiFetch<Reservation[]>(
    `/reservations${date ? `?date=${date}` : ""}`,
    { headers: authHeader(token) },
  );

export const assignTable = (token: string, id: number, tableNumber: number) =>
  apiFetch<Reservation>(`/reservations/${id}/table`, {
    method: "PUT",
    body: JSON.stringify({ tableNumber }),
    headers: authHeader(token),
  });

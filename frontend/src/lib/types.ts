// Mirrors the NestJS backend's entities/DTOs (see backend/src/menu, /orders,
// /auth, /users, /reservations). Kept as one file since the shapes are
// small — split out per-feature if this grows much further.

export interface Category {
  id: number;
  name: string;
  displayOrder: number;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  available: boolean;
  tags: string[];
  // 0 = not spicy, 1 = mild, 2 = medium, 3 = hot.
  spiceLevel: number;
  prepTimeMinutes: number | null;
  // Promotional label ("Best Seller", "Chef's Pick") — separate from
  // `tags`, which are dietary/ingredient facts, not marketing copy.
  badge: string | null;
  category: Category;
  categoryId: number;
}

export interface PaginatedMenuItems {
  data: MenuItem[];
  total: number;
  page: number;
  limit: number;
}

export type UserRole = "customer" | "staff" | "admin";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

// Full profile as returned by GET /users/me — same shape as AuthUser today,
// kept as its own type since the backend models it as a separate resource
// and this is what profile-editing code should depend on.
export type UserProfile = AuthUser;

export interface Address {
  id: number;
  userId: number;
  label: string;
  area: string;
  street: string;
  building: string;
  floor: string | null;
  landmark: string | null;
  isDefault: boolean;
}

export type OrderType = "dine_in" | "pickup" | "delivery";
export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

// Ordered stepper stages for the tracking UI. `cancelled` is handled
// separately since it isn't a step on the normal path.
export const ORDER_STATUS_STEPS: OrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "completed",
];

export interface OrderItem {
  id: number;
  menuItem: MenuItem;
  menuItemId: number;
  quantity: number;
  priceAtOrder: number;
}

export interface Order {
  id: number;
  userId: number;
  // Only populated when fetched via a staff/admin endpoint (GET /orders,
  // GET /orders/:id) — the backend joins it in for those, but not for
  // GET /orders/mine (a customer already knows who they are).
  user?: AuthUser;
  orderType: OrderType;
  tableNumber: number | null;
  contactPhone: string;
  deliveryAddress: string | null;
  status: OrderStatus;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export type ReservationStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Reservation {
  id: number;
  userId: number;
  // Same deal as Order.user — only present from the staff/admin GET /reservations.
  user?: AuthUser;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  partySize: number;
  tableNumber: number | null;
  status: ReservationStatus;
  notes: string | null;
  createdAt: string;
}

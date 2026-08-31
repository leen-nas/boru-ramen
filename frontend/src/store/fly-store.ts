import { create } from "zustand";

export interface Flight {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

// Holds the "in flight" bubbles for the add-to-cart animation. Purely
// visual — cart contents update immediately and separately (see
// cart-store), this just tracks what's currently arcing across the screen.
interface FlyState {
  flights: Flight[];
  launch: (flight: Omit<Flight, "id">) => void;
  land: (id: string) => void;
}

export const useFlyStore = create<FlyState>((set) => ({
  flights: [],
  launch: (flight) =>
    set((state) => ({
      flights: [...state.flights, { ...flight, id: crypto.randomUUID() }],
    })),
  land: (id) =>
    set((state) => ({
      flights: state.flights.filter((flight) => flight.id !== id),
    })),
}));

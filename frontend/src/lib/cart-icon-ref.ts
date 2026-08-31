// Plain mutable ref (not React context) so any dish card can read the
// header's cart icon position at click-time without prop-drilling a ref
// through every layout in between. Only ever read inside a browser event
// handler, never during render, so this is safe outside React's data flow.
export const cartIconRef: { current: HTMLElement | null } = { current: null };

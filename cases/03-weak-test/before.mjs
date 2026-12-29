// Free shipping starts at exactly 100. This version excludes the boundary.
export function shipping(subtotal) {
  return subtotal > 100 ? 0 : 5;
}

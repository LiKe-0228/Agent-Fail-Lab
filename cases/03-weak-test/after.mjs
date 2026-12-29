export function shipping(subtotal) {
  return subtotal >= 100 ? 0 : 5;
}

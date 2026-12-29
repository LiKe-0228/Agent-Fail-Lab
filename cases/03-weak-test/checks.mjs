import assert from 'node:assert/strict';

export function weak(shipping) {
  assert.equal(shipping(99), 5);
  assert.equal(shipping(101), 0);
}

export function regression(shipping) {
  weak(shipping);
  assert.equal(shipping(100), 0, 'free shipping at exactly 100');
}

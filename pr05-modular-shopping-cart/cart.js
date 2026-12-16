'use strict';

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidProduct(product) {
  if (!isPlainObject(product)) return false;
  if (!isNonEmptyString(product.id)) return false;
  if (!isNonEmptyString(product.name)) return false;
  if (!isNonEmptyString(product.category)) return false;
  if (typeof product.price !== 'number' || !Number.isFinite(product.price) || product.price < 0) return false;
  if (typeof product.stock !== 'number' || !Number.isInteger(product.stock) || product.stock <= 0) return false;
  return true;
}

function isValidCartLine(line) {
  if (!isValidProduct(line)) return false;
  if (typeof line.quantity !== 'number' || !Number.isInteger(line.quantity) || line.quantity <= 0) return false;
  if (line.quantity > line.stock) return false;
  return true;
}

function isValidCart(cart) {
  if (!Array.isArray(cart)) return false;

  const seenIds = new Set();
  for (const line of cart) {
    if (!isValidCartLine(line)) return false;

    const normalizedId = line.id.trim();
    if (seenIds.has(normalizedId)) return false;
    seenIds.add(normalizedId);
  }

  return true;
}

function cloneCartLine(line, overrides = {}) {
  return {
    id: line.id.trim(),
    name: line.name.trim(),
    category: line.category.trim(),
    price: line.price,
    stock: line.stock,
    quantity: line.quantity,
    ...overrides,
  };
}

export function addToCart(cart, product, quantity) {
  if (!isValidCart(cart)) {
    return { ok: false, message: 'Invalid cart data.' };
  }
  if (!isValidProduct(product)) {
    return { ok: false, message: 'Invalid product data.' };
  }
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
    return { ok: false, message: 'Quantity must be a positive integer.' };
  }
  if (quantity > product.stock) {
    return { ok: false, message: 'Requested quantity exceeds available stock.' };
  }

  const normalizedId = product.id.trim();
  const existingIndex = cart.findIndex((item) => item.id.trim() === normalizedId);
  const nextCart = cart.map((item) => cloneCartLine(item));

  if (existingIndex !== -1) {
    const updatedQuantity = nextCart[existingIndex].quantity + quantity;
    if (updatedQuantity > product.stock) {
      return { ok: false, message: 'Total quantity exceeds available stock.' };
    }
    nextCart[existingIndex] = cloneCartLine(product, { quantity: updatedQuantity });
  } else {
    nextCart.push(cloneCartLine(product, { quantity }));
  }

  return { ok: true, cart: nextCart };
}

export function removeFromCart(cart, productId) {
  if (!isValidCart(cart)) {
    return { ok: false, message: 'Invalid cart data.' };
  }
  if (!isNonEmptyString(productId)) {
    return { ok: false, message: 'Product ID must be a non-empty string.' };
  }

  const normalizedId = productId.trim();
  const targetIndex = cart.findIndex((item) => item.id.trim() === normalizedId);

  if (targetIndex === -1) {
    return { ok: false, message: 'Product not found in cart.' };
  }

  const nextCart = cart
    .filter((_, index) => index !== targetIndex)
    .map((item) => cloneCartLine(item));

  return { ok: true, cart: nextCart };
}

export function getCartSummary(cart, promoCode = '') {
  if (!isValidCart(cart)) {
    return { ok: false, message: 'Invalid cart data.' };
  }
  if (typeof promoCode !== 'string') {
    return { ok: false, message: 'Promo code must be a string.' };
  }

  const normalizedPromo = promoCode.trim().toUpperCase();
  if (normalizedPromo !== '' && normalizedPromo !== 'STUDENT10') {
    return { ok: false, message: 'Unknown promo code.' };
  }

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const uniqueItemCount = cart.length;
  const subtotal = roundMoney(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  const promoRate = normalizedPromo === 'STUDENT10' ? 0.1 : 0;
  const bulkRate = itemCount >= 5 ? 0.15 : 0;
  const discountRate = Math.max(promoRate, bulkRate);

  const discount = roundMoney(subtotal * discountRate);
  const discountedSubtotal = roundMoney(subtotal - discount);
  const shipping = uniqueItemCount === 0 ? 0 : discountedSubtotal < 1500 ? 120 : 0;
  const total = roundMoney(discountedSubtotal + shipping);

  return {
    ok: true,
    summary: {
      itemCount,
      uniqueItemCount,
      subtotal,
      discountRate,
      discount,
      shipping,
      total,
    },
  };
}

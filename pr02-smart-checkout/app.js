'use strict';

function calculateCheckout(subtotal, isStudent, deliveryType) {
  // 1. Validate all three inputs. Return { ok: false, message: '...' } when invalid.
  if (typeof subtotal !== 'number' || !Number.isFinite(subtotal) || subtotal < 0) {
    return { ok: false, message: 'Invalid subtotal' };
  }

  if (typeof isStudent !== 'boolean') {
    return { ok: false, message: 'Invalid isStudent' };
  }

  if (typeof deliveryType !== 'string') {
    return { ok: false, message: 'Invalid deliveryType' };
  }

  const normalizedDelivery = deliveryType.toLowerCase().trim();
  const validDeliveryTypes = ['pickup', 'standard', 'express'];
  if (!validDeliveryTypes.includes(normalizedDelivery)) {
    return { ok: false, message: 'Invalid deliveryType' };
  }

  // 2. Choose one discount rate: 10%, otherwise 5% for a student, otherwise 0%.
  let discountRate = 0;
  if (subtotal >= 1000) {
    discountRate = 0.10;
  } else if (isStudent) {
    discountRate = 0.05;
  }

  // 3. Calculate and round the discount amount and discounted subtotal.
  const discountAmount = Math.round((subtotal * discountRate) * 100) / 100;
  const discountedSubtotal = Math.round((subtotal - discountAmount) * 100) / 100;

  // 4. Choose the delivery fee using the rules from README.md.
  let deliveryFee = 0;
  if (normalizedDelivery === 'pickup') {
    deliveryFee = 0;
  } else if (normalizedDelivery === 'standard') {
    deliveryFee = discountedSubtotal >= 750 ? 0 : 80;
  } else if (normalizedDelivery === 'express') {
    deliveryFee = 150;
  }

  // 5. Calculate and round the final total.
  const total = Math.round((discountedSubtotal + deliveryFee) * 100) / 100;

  // 6. Replace this placeholder with the successful result object.
  return {
    ok: true,
    subtotal,
    discountRate,
    discountAmount,
    discountedSubtotal,
    deliveryType: normalizedDelivery,
    deliveryFee,
    total
  };
}

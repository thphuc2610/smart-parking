const { validateBody } = require('./common');

exports.validateCreateOrder = validateBody([
  { field: 'bookingId', label: 'Booking id', required: true, type: 'objectId' },
  { field: 'type', label: 'Payment type', required: true, type: 'string', enum: ['BOOKING', 'FINE'] },
]);

exports.validateVerifyPayment = validateBody([
  { field: 'razorpay_order_id', label: 'Razorpay order id', required: true, type: 'string', minLength: 2, maxLength: 120 },
  { field: 'razorpay_payment_id', label: 'Razorpay payment id', required: true, type: 'string', minLength: 2, maxLength: 120 },
  { field: 'razorpay_signature', label: 'Razorpay signature', required: true, type: 'string', minLength: 2, maxLength: 200 },
  { field: 'bookingId', label: 'Booking id', required: true, type: 'objectId' },
  { field: 'type', label: 'Payment type', required: true, type: 'string', enum: ['BOOKING', 'FINE'] },
]);

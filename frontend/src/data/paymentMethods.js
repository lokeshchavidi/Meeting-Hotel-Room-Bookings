export const PAYMENT_METHODS = [
  {
    id: 'CARD',
    label: 'Card',
    hint: 'Visa, Mastercard, RuPay',
  },
  {
    id: 'PHONEPE',
    label: 'PhonePe',
    hint: 'Pay with PhonePe app',
  },
  {
    id: 'QR',
    label: 'QR code',
    hint: 'Scan & pay',
  },
  {
    id: 'UPI',
    label: 'UPI',
    hint: 'Any UPI ID',
  },
  {
    id: 'NET_BANKING',
    label: 'Net banking',
    hint: 'Internet banking',
  },
  {
    id: 'RAZORPAY',
    label: 'Razorpay',
    hint: 'Admin-connected gateway',
    requiresGateway: true,
  },
]

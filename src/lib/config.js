// Business settings in one place. Values marked "pending" wait for the team's confirmation
// (requirements doc, open questions in sections 3 and 5).

export const LANGUAGES = ['en', 'ar']
export const DEFAULT_LANGUAGE = 'en'

// Mock data stores every price in USD; display currency is converted with these fixed rates.
export const CURRENCIES = {
  USD: { rate: 1 },
  SAR: { rate: 3.75 },
  EGP: { rate: 48 },
}
export const DEFAULT_CURRENCY = 'USD' // pending

export const PRICING = {
  taxRate: 0.15, // pending: may vary by hotel country
  memberDiscountRate: 0.05, // pending
}

export const CONTACT = {
  email: 'support@stayora.com', // pending
  phone: null, // pending
  address: null, // pending: hidden until confirmed
  hours: { en: '8:00 AM – 5:00 PM, Monday to Saturday', ar: '8:00 ص – 5:00 م، من الإثنين إلى السبت' },
}

export const OTP_LENGTH = 6
export const OTP_RESEND_SECONDS = 60
export const MOCK_OTP = '123456'

export const HOTELS_PAGE_SIZE = 10

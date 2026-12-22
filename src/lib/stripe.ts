import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
  typescript: true,
})

export const STRIPE_PRICES = {
  PRO: process.env.STRIPE_PRICE_PRO!,
  ELITE: process.env.STRIPE_PRICE_ELITE!,
}

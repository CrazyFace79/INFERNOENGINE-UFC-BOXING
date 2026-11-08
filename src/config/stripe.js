// Enlaces de pago de Stripe (Payment Links). Pega aquí los https://buy.stripe.com/… de cada plan.
// Son públicos: no pongas NUNCA aquí la clave secreta sk_…
export const STRIPE_LINKS = {
  pro: '',          // Inferno Engine PRO — 29 $/mes
  elite: '',        // Inferno Engine ELITE — 79 $/mes
  black: '',        // Inferno Engine BLACK — 149 $/mes
  enterprise: '',   // Inferno Engine ENTERPRISE — 499 $/mes (o deja vacío para «Contact us»)
};
export const CONTACT_EMAIL = 'vandamme25@gmail.com';

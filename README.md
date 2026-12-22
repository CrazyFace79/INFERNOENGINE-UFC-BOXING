# 🔥 INFERNO ENGINE PRO

Análisis profesional de apuestas deportivas para UFC y Boxing.

**Filosofía:** Si no hay edge real, no hay pick.

## Stack

- **Frontend:** Next.js 14 (App Router)
- **Backend:** Supabase (Postgres + RLS + Auth)
- **Pagos:** Stripe Subscriptions
- **Deploy:** Vercel

## Características

- ✅ Cálculo real de Expected Value (EV)
- ✅ Clasificación GODMODE (EV ≥ 6%, conf ≥ 70) y VALUE (EV ≥ 3%)
- ✅ Máximo 1 pick por evento (conflict resolver)
- ✅ Días con 0 picks son normales
- ✅ Planes FREE / PRO / ELITE con Stripe

## Setup Local

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# 3. Ejecutar migraciones en Supabase
# (desde el dashboard de Supabase, ejecutar SQL en supabase/migrations/)

# 4. Iniciar servidor de desarrollo
npm run dev
```

## Variables de Entorno

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO=
STRIPE_PRICE_ELITE=
```

## Reglas del Motor

1. **EV ≤ 0** → NO PICK
2. **modelProb null/0** → NO PICK
3. **confidence < 50** → NO PICK
4. **Máximo 1 pick por evento** (se elige el de mayor EV)
5. **AVOID nunca se muestra**

## Clasificación

| Tipo | Requisitos | Stake |
|------|-----------|-------|
| GODMODE | EV ≥ 6% AND conf ≥ 70 | 1.0% |
| VALUE | EV ≥ 3% | 0.5% |

## Planes

| Feature | FREE | PRO | ELITE |
|---------|------|-----|-------|
| Picks/día | 0-1 | 1-3 | 1-3 |
| GODMODE | ❌ | ✅ | ✅ |
| Stakes | ❌ | ✅ | ✅ |
| Historial | Limitado | Completo | Completo |
| Alertas | ❌ | ✅ | Premium |
| Acceso anticipado | ❌ | ❌ | ✅ |

## Deploy en Vercel

1. Conectar repositorio en Vercel
2. Configurar variables de entorno
3. Deploy automático

## Stripe Setup

1. Crear productos en Stripe Dashboard:
   - PRO: €19/mes
   - ELITE: €49/mes

2. Crear webhook apuntando a `/api/webhooks/stripe`
   - Eventos: `checkout.session.completed`, `customer.subscription.*`, `invoice.payment_failed`

3. Copiar IDs a variables de entorno

## Disclaimer

⚠️ Las apuestas conllevan riesgo. No garantizamos beneficios. Solo proporcionamos análisis basado en datos.

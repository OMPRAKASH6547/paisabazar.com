# MyPaisa.com

Local fintech marketplace for discovering nearby cash or digital availability. This is not a wallet, bank, or money-transfer product.

## Run locally

1. Copy `.env.example` to `.env.local` if needed (already created).
2. Set `MONGODB_URI` to your MongoDB Atlas connection string.
3. `npm install`
4. `npm run seed` (optional demo accounts)
5. `npm run dev`

Open http://localhost:3000

### Demo accounts after seed

- Admin: `oscar.d@example.net` / `Admin@MyPaisa2026`
- Customer: `maria.s@example.com` / `Customer@123`
- Individual provider: `nathan.k@example.net` / `Provider@123`
- Business provider: `wendy.h@example.net` / `Business@123`

PAN checks, identity verification, Cloudinary uploads, and payments stay **simulated** until the matching API keys are configured.

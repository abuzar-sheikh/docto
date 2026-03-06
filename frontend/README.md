# Docto Frontend

Production-ready React frontend for Doctos - Haleema's System.

## Tech Stack

- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router** for routing
- **Axios** for API calls
- **Context API** for state management

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables**
   - Copy `.env.example` to `.env`
   - Set `VITE_API_BASE_URL` (default: http://localhost:5000/api/v1)

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Features

- ✅ JWT authentication with httpOnly cookies
- ✅ Protected routes
- ✅ Role-based dashboards (Patient, Doctor, Admin)
- ✅ Automatic token refresh
- ✅ Clean, reusable components
- ✅ Tailwind CSS styling

## Next Steps

- Patient module: Doctor listing, appointment booking, lab reports
- Doctor module: Profile management, availability, appointments
- Admin module: User management, doctor management, appointments

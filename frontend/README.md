# Docto Frontend

Production-ready React frontend for Docto healthcare management system.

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

## Project Structure

```
src/
├── components/        # Reusable components
│   └── ProtectedRoute.jsx
├── contexts/          # Context providers
│   └── AuthContext.jsx
├── pages/             # Page components
│   ├── auth/          # Authentication pages
│   ├── dashboards/    # Role-based dashboards
│   └── ...
├── config/            # Configuration files
│   └── api.js         # Axios setup
├── App.jsx            # Main app component
├── main.jsx           # Entry point
└── index.css          # Global styles
```

## Features

- ✅ JWT authentication with httpOnly cookies
- ✅ Protected routes
- ✅ Role-based dashboards (Patient, Doctor, Admin)
- ✅ Automatic token refresh
- ✅ Clean, reusable components
- ✅ Tailwind CSS styling

## API Integration

The frontend uses Axios with interceptors to:
- Automatically add access tokens to requests
- Handle token refresh on 401 errors
- Manage httpOnly cookies for refresh tokens

## Next Steps

- Patient module: Doctor listing, appointment booking, lab reports
- Doctor module: Profile management, availability, appointments
- Admin module: User management, doctor management, appointments

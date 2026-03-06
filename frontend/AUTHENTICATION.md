# Frontend Authentication Flow Documentation

## ✅ Complete Authentication System

### Features Implemented

1. **Login & Signup Pages**
   - Clean, responsive UI with Tailwind CSS
   - Form validation
   - Error handling and display
   - Loading states
   - Auto-redirect if already authenticated

3. **AuthContext for Global State**
   - Stores user data and access token
   - Provides authentication methods (login, register, logout)
   - Role-based helpers (isPatient, isDoctor, isAdmin)
   - Loading state management

4. **Auto Login Check on Refresh**
   - Checks for stored token on mount
   - Validates token by fetching user profile
   - Attempts token refresh if token expired
   - Clears invalid tokens

5. **Protected Routes**
   - Role-based access control
   - Redirects to login if not authenticated
   - Redirects to unauthorized if wrong role
   - Preserves attempted route for post-login redirect

6. **Logout Functionality**
   - Calls backend logout endpoint
   - Clears refresh token on server
   - Clears local storage
   - Resets auth state

## API Integration

### Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/login` | User login |
| POST | `/auth/register` | User registration |
| POST | `/auth/logout` | User logout |
| POST | `/auth/refresh` | Refresh access token |
| GET | `/users/me` | Get current user profile |

## State Management

### AuthContext State

```javascript
{
  user: User | null,              // Current user object
  accessToken: string | null,      // Access token
  loading: boolean,                // Initial auth check loading
  isAuthenticated: boolean,        // Auth status
  isPatient: boolean,              // Role helpers
  isDoctor: boolean,
  isAdmin: boolean,
  login: Function,                 // Login method
  register: Function,              // Register method
  logout: Function,                // Logout method
  refreshToken: Function,          // Refresh token method
}
```

## Testing the Flow

1. **Login Flow**
   - Navigate to `/login`
   - Enter credentials
   - Should redirect to `/dashboard`
   - Check localStorage for token and user

2. **Auto Login**
   - Login successfully
   - Refresh page
   - Should remain logged in
   - User data should persist

3. **Token Refresh**
   - Login successfully
   - Wait for token to expire (or manually remove from localStorage)
   - Make an API call
   - Should automatically refresh token
   - Request should succeed

4. **Logout**
   - Click logout button
   - Should clear localStorage
   - Should redirect to `/login`
   - Cannot access protected routes

5. **Protected Routes**
   - Try accessing `/dashboard` without login
   - Should redirect to `/login`
   - After login, should redirect back to `/dashboard`

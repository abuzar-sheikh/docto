# Frontend Authentication Flow Documentation

## ✅ Complete Authentication System

### Features Implemented

1. **Login & Signup Pages**
   - Clean, responsive UI with Tailwind CSS
   - Form validation
   - Error handling and display
   - Loading states
   - Auto-redirect if already authenticated

2. **Axios Instance with Credentials**
   - `withCredentials: true` for httpOnly cookies
   - Request interceptor adds access token
   - Response interceptor handles token refresh
   - Automatic retry on 401 errors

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

### Request Flow

1. **Login/Register**
   ```
   User submits form
   → POST /auth/login or /auth/register
   → Receive accessToken + user data
   → Store in localStorage
   → Update AuthContext state
   → Redirect to dashboard
   ```

2. **Auto Login Check**
   ```
   App loads
   → Check localStorage for accessToken
   → If exists, GET /users/me to validate
   → If 401, try POST /auth/refresh
   → Update state with user data
   ```

3. **API Request with Token**
   ```
   API call made
   → Request interceptor adds Bearer token
   → If 401 response
   → Try POST /auth/refresh
   → Retry original request with new token
   → If refresh fails, logout user
   ```

4. **Logout**
   ```
   User clicks logout
   → POST /auth/logout (clears server refresh token)
   → Clear localStorage
   → Reset AuthContext state
   → Redirect to login
   ```

## File Structure

```
src/
├── contexts/
│   └── AuthContext.jsx          # Global auth state & methods
├── components/
│   ├── ProtectedRoute.jsx       # Route protection component
│   └── LoadingSpinner.jsx       # Loading indicator
├── pages/
│   ├── auth/
│   │   ├── Login.jsx           # Login page
│   │   └── Register.jsx       # Registration page
│   └── Dashboard.jsx          # Role-based dashboard router
├── config/
│   └── api.js                  # Axios instance with interceptors
└── utils/
    └── auth.js                 # Auth utility functions
```

## Usage Examples

### Using AuthContext

```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, isPatient, login, logout } = useAuth();

  if (!isAuthenticated) {
    return <div>Please login</div>;
  }

  return (
    <div>
      <p>Welcome, {user.firstName}!</p>
      {isPatient && <p>Patient features</p>}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Protected Routes

```jsx
import ProtectedRoute from '../components/ProtectedRoute';

// Protect route for any authenticated user
<ProtectedRoute>
  <MyComponent />
</ProtectedRoute>

// Protect route for specific roles
<ProtectedRoute allowedRoles={['Admin', 'Doctor']}>
  <AdminComponent />
</ProtectedRoute>
```

### Making Authenticated API Calls

```jsx
import api from '../config/api';

// Token is automatically added by interceptor
const response = await api.get('/users/me');
const user = response.data.data.user;
```

## Security Features

- ✅ httpOnly cookies for refresh tokens (XSS protection)
- ✅ Access tokens in memory/localStorage
- ✅ Automatic token refresh on expiration
- ✅ Token validation on app load
- ✅ Secure logout (clears server-side tokens)
- ✅ Protected routes prevent unauthorized access
- ✅ Role-based access control

## Error Handling

- **Login/Register Errors**: Displayed to user in form
- **Token Expiration**: Automatically refreshed
- **Refresh Failure**: User logged out and redirected
- **Network Errors**: Handled gracefully with user feedback
- **401 Errors**: Automatic token refresh and retry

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

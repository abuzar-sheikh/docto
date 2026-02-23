# Authentication System Documentation

## ✅ Complete Features

### 1. **Signup & Login**
- **POST `/api/v1/auth/register`** - User registration
- **POST `/api/v1/auth/login`** - User login
- Both endpoints return access token and set refresh token cookie

### 2. **JWT Access + Refresh Tokens**
- **Access Token**: Short-lived (15min default), sent in response body
- **Refresh Token**: Long-lived (7 days default), stored in httpOnly cookie + DB
- **POST `/api/v1/auth/refresh`** - Get new access token using refresh token
- **POST `/api/v1/auth/logout`** - Invalidate refresh token

### 3. **bcrypt Password Hashing**
- Passwords hashed with **bcryptjs** (12 rounds)
- Automatic hashing on save (Mongoose pre-save hook)
- Password comparison method: `user.comparePassword(candidate)`

### 4. **Role-Based Middleware**
- **`protect`** - Requires valid JWT, attaches `req.user = { id, role }`
- **`restrictTo(...roles)`** - Restricts access to specific roles
- Supports: `Patient`, `Doctor`, `Admin`

### 5. **Input Validation**
- **express-validator** middleware for all auth endpoints
- **Email**: Valid format, normalized, required
- **Password**: 
  - Minimum 8 characters
  - At least 1 uppercase letter
  - At least 1 lowercase letter
  - At least 1 number
- **Names**: 1-50 chars, alphanumeric + spaces/hyphens/apostrophes
- **Role**: Optional, must be `Patient` or `Doctor` (defaults to Patient)

## Security Features

- ✅ Passwords never returned in responses
- ✅ Refresh tokens stored in httpOnly cookies (XSS protection)
- ✅ Secure cookies in production (`secure: true`)
- ✅ Token expiration handling
- ✅ User active status check
- ✅ Rate limiting on all API routes
- ✅ MongoDB injection protection (express-mongo-sanitize)
- ✅ Helmet security headers

## Usage Examples

### Register
```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "Patient"  // optional
}
```

### Login
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

### Protected Route
```bash
GET /api/v1/users/me
Authorization: Bearer <accessToken>
```

### Refresh Token
```bash
POST /api/v1/auth/refresh
# Uses refreshToken cookie automatically
# OR send in body: { "refreshToken": "..." }
```

### Logout
```bash
POST /api/v1/auth/logout
# Clears refreshToken cookie and invalidates token in DB
```

## File Structure

```
src/
├── controllers/
│   └── authController.js    # Register, login, refresh, logout
├── middleware/
│   ├── auth.js              # protect, restrictTo
│   └── validation.js        # Input validation rules
├── models/
│   └── User.js              # User schema with bcrypt hashing
├── routes/
│   └── auth.js              # Auth routes with validation
└── utils/
    └── tokenUtils.js        # JWT generation & verification
```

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

````bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}

### Logout
```bash
POST /api/v1/auth/logout
# Clears refreshToken cookie and invalidates token in DB
````

# Application Optimization Documentation

## ✅ Optimizations Implemented

### 1. **MongoDB Indexes**

Optimized database queries with strategic indexes for all models:

#### User Model

- `email: 1` - Unique index for login queries
- `role: 1` - For filtering by role
- `isActive: 1` - For filtering active users
- `role: 1, isActive: 1` - Compound index for admin queries
- `email: 1, isActive: 1` - Compound index for login with active check
- `createdAt: -1` - For sorting by creation date

#### Doctor Model

- `user: 1` - Unique index for user lookup
- `specialization: 1` - For filtering by specialization
- `isAvailable: 1` - For filtering available doctors
- `isVerified: 1` - For filtering verified doctors
- `isAvailable: 1, isVerified: 1` - Compound index for patient queries
- `specialization: 1, isAvailable: 1` - Compound index for filtered searches
- `createdAt: -1` - For sorting by creation date

#### Appointment Model

- `doctor: 1, appointmentDate: 1, appointmentTime: 1` - Prevent duplicates + doctor schedule lookup
- `patient: 1, appointmentDate: -1` - Patient appointments sorted by date
- `doctor: 1, appointmentDate: -1` - Doctor appointments sorted by date
- `status: 1, appointmentDate: 1` - Admin filter by status and date
- `patient: 1, status: 1` - Patient filter own appointments by status
- `doctor: 1, status: 1` - Doctor filter own appointments by status
- `appointmentDate: 1, appointmentTime: 1` - Date range queries
- `createdAt: -1` - Sort by creation date

#### Availability Model

- `doctor: 1, dayOfWeek: 1` - Unique compound index
- `doctor: 1, isAvailable: 1` - Get doctor's available slots
- `dayOfWeek: 1, isAvailable: 1` - Filter by day and availability

#### LabReport Model

- `patient: 1` - Patient's own reports
- `doctor: 1` - Doctor's assigned reports
- `appointment: 1` - Link to appointments
- `status: 1` - Filter by status
- `patient: 1, status: 1` - Patient filter by status
- `patient: 1, testDate: -1` - Patient reports sorted by date
- `doctor: 1, status: 1` - Doctor filter by status
- `testDate: -1` - Sort by test date
- `createdAt: -1` - Sort by upload date

**Benefits:**

- Faster query execution
- Reduced database load
- Better scalability
- Optimized compound queries

### 2. **Pagination**

Created utility functions for consistent pagination:

**File:** `src/utils/pagination.js`

**Features:**

- Returns pagination metadata (totalPages, hasNext, hasPrev)

**All list endpoints include:**

- `page` query parameter (default: 1)
- `limit` query parameter (default: 20, max: 100)
- Pagination metadata in response

### 3. **Rate Limiting**

Implemented tiered rate limiting for different route types:

**File:** `src/middleware/rateLimiter.js`

#### Rate Limiters:

1. **General Limiter** (100 req/15min)
   - Applied to all API routes
   - Default for most endpoints

2. **Auth Limiter** (25 req/15min)
   - Applied to `/auth/*` routes
   - Prevents brute force attacks
   - Skips successful requests from count

3. **Upload Limiter** (25 req/15min)
   - Applied to file upload endpoints
   - Prevents abuse of file storage

4. **Admin Limiter** (200 req/15min)
   - Applied to `/admin/*` routes
   - More lenient for admin operations

**Configuration:**

- Configurable via environment variables
- Standard headers for rate limit info
- Custom error messages

### 4. **Helmet & CORS**

#### CORS Configuration

**Configuration:**

- `CORS_ORIGIN` - Comma-separated list of allowed origins
- Development: Allows all origins
- Production: Requires explicit origin list

## Environment Variables

```env
# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000        # 15 minutes
RATE_LIMIT_MAX=100                  # General API limit
RATE_LIMIT_AUTH_MAX=5               # Auth endpoints limit
RATE_LIMIT_UPLOAD_MAX=10            # Upload endpoints limit
RATE_LIMIT_ADMIN_MAX=200            # Admin endpoints limit

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:5173

# Body Size Limits
JSON_LIMIT=10kb
URLENCODED_LIMIT=10kb
```

## Best Practices

### Pagination

- Default limit: 20 items per page
- Maximum limit: 100 items per page
- Include pagination metadata in responses

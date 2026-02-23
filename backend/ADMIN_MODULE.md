# Admin Dashboard Module Documentation

## ✅ Complete Features

### 1. **Manage Doctors**
- List all doctors with filters (specialization, availability, verification status)
- View doctor details
- Update doctor profiles
- Verify/unverify doctors
- Delete doctor profiles

### 2. **Manage Users**
- List all users with filters (role, active status, search)
- View user details
- Update user information (name, role, active status)
- Activate/deactivate users
- Delete users (prevents deleting admins)

### 3. **View Appointments**
- List all appointments with filters (status, doctor, patient, date range)
- View appointment details
- Dashboard statistics

## API Endpoints

All admin endpoints require **Admin** role authentication.

### Dashboard Statistics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/dashboard/stats` | Get dashboard statistics (users, doctors, appointments, lab reports) |

### User Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | List all users (query: `role`, `isActive`, `search`, `page`, `limit`) |
| GET | `/api/v1/admin/users/:id` | Get user by ID |
| PATCH | `/api/v1/admin/users/:id` | Update user (firstName, lastName, role, isActive) |
| DELETE | `/api/v1/admin/users/:id` | Delete user (cannot delete admins) |
| PATCH | `/api/v1/admin/users/:id/activate` | Activate/deactivate user |

### Doctor Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/doctors` | List all doctors (query: `specialization`, `isAvailable`, `isVerified`, `search`, `page`, `limit`) |
| GET | `/api/v1/admin/doctors/:id` | Get doctor by ID |
| PATCH | `/api/v1/admin/doctors/:id` | Update doctor profile |
| DELETE | `/api/v1/admin/doctors/:id` | Delete doctor profile |
| PATCH | `/api/v1/admin/doctors/:id/verify` | Verify/unverify doctor |

### Appointment Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/appointments` | List all appointments (query: `status`, `doctorId`, `patientId`, `startDate`, `endDate`, `page`, `limit`) |
| GET | `/api/v1/admin/appointments/:id` | Get appointment by ID |

## Query Parameters

### User Listing
- `role`: Filter by role (Patient, Doctor, Admin)
- `isActive`: Filter by active status (true/false)
- `search`: Search by email, firstName, lastName
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

### Doctor Listing
- `specialization`: Filter by specialization (case-insensitive)
- `isAvailable`: Filter by availability (true/false)
- `isVerified`: Filter by verification status (true/false)
- `search`: Search by doctor's user email, firstName, lastName
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

### Appointment Listing
- `status`: Filter by status (Pending, Confirmed, Completed, Cancelled)
- `doctorId`: Filter by doctor ID
- `patientId`: Filter by patient ID
- `startDate`: Filter appointments from date (ISO 8601)
- `endDate`: Filter appointments to date (ISO 8601)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

## Dashboard Statistics Response

```json
{
  "success": true,
  "data": {
    "users": {
      "total": 150,
      "active": 145,
      "patients": 120
    },
    "doctors": {
      "total": 25,
      "verified": 20
    },
    "appointments": {
      "total": 500,
      "pending": 50,
      "confirmed": 100,
      "completed": 300,
      "cancelled": 50
    },
    "labReports": {
      "total": 200,
      "pending": 30
    }
  }
}
```

## Validation

### User Update
- `firstName`: Optional, 1-50 chars, alphanumeric + spaces/hyphens/apostrophes
- `lastName`: Optional, 1-50 chars, alphanumeric + spaces/hyphens/apostrophes
- `role`: Optional, must be Patient, Doctor, or Admin
- `isActive`: Optional, boolean

### Doctor Update
- `specialization`: Optional, max 100 chars
- `qualifications`: Optional, array of {degree, institution, year}
- `experience`: Optional, non-negative integer
- `bio`: Optional, max 1000 chars
- `consultationFee`: Optional, non-negative number
- `languages`: Optional, array of strings
- `isAvailable`: Optional, boolean
- `isVerified`: Optional, boolean

## Business Logic

### User Management
- Cannot delete admin users
- Deleting a doctor user also deletes their doctor profile
- Role changes are validated against allowed roles

### Doctor Management
- Verification status can be toggled by admin
- Doctor availability can be managed
- Deleting doctor profile does not delete the user account

### Appointment Viewing
- Admins can view all appointments regardless of status
- Filters allow comprehensive search and analysis
- Date range filtering for reporting

## Access Control

- **All endpoints**: Admin role required
- Uses `restrictTo(ROLES.ADMIN)` middleware
- Returns 403 if non-admin tries to access

## File Structure

```
src/
├── controllers/
│   └── adminController.js   # Admin CRUD operations
├── routes/
│   └── admin.js              # Admin routes
└── middleware/
    └── validation.js         # Admin validation rules
```

## Example Requests

### Get Dashboard Stats
```bash
GET /api/v1/admin/dashboard/stats
Authorization: Bearer <admin_token>
```

### List Users
```bash
GET /api/v1/admin/users?role=Patient&isActive=true&page=1&limit=20
Authorization: Bearer <admin_token>
```

### Update User
```bash
PATCH /api/v1/admin/users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "firstName": "John",
  "role": "Doctor",
  "isActive": true
}
```

### List Doctors
```bash
GET /api/v1/admin/doctors?specialization=Cardiology&isVerified=true
Authorization: Bearer <admin_token>
```

### Verify Doctor
```bash
PATCH /api/v1/admin/doctors/:id/verify
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "isVerified": true
}
```

### List Appointments
```bash
GET /api/v1/admin/appointments?status=Pending&startDate=2026-02-01&endDate=2026-02-28
Authorization: Bearer <admin_token>
```

## Security Features

- ✅ Admin-only access with role-based middleware
- ✅ Input validation for all updates
- ✅ Prevents deleting admin users
- ✅ Comprehensive error handling
- ✅ Pagination to prevent large queries
- ✅ Search functionality with regex sanitization

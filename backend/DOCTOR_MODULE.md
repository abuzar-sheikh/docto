# Doctor Module Documentation

## ✅ Complete Features

### 1. **Doctor Profile**
- Create, read, update doctor profile
- Fields: specialization, qualifications, experience, bio, consultation fee, languages
- Profile verification status
- Availability toggle

### 2. **Availability Schedule**
- Set weekly availability (day of week, start/end time)
- Multiple time slots per week
- Enable/disable specific days
- Public view of doctor availability

### 3. **Appointment Management**
- Patients can book appointments
- Doctors can confirm/complete appointments
- Both can cancel appointments
- Status tracking: Pending → Confirmed → Completed/Cancelled
- Automatic conflict detection

## API Endpoints

### Doctor Profile

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/doctors` | Public | List all doctors (query: `specialization`, `isAvailable`, `page`, `limit`) |
| GET | `/api/v1/doctors/:id` | Public | Get doctor by ID |
| GET | `/api/v1/doctors/profile/me` | Doctor | Get own profile |
| POST | `/api/v1/doctors/profile` | Doctor | Create doctor profile |
| PATCH | `/api/v1/doctors/profile` | Doctor | Update doctor profile |

### Availability Schedule

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/doctors/:doctorId/availability` | Public | Get doctor's availability |
| GET | `/api/v1/doctors/availability/me` | Doctor | Get own availability |
| POST | `/api/v1/doctors/availability` | Doctor | Create availability slot |
| PATCH | `/api/v1/doctors/availability/:id` | Doctor | Update availability slot |
| DELETE | `/api/v1/doctors/availability/:id` | Doctor | Delete availability slot |

### Appointments

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/appointments` | Patient | Create appointment |
| GET | `/api/v1/appointments/my-appointments` | Patient/Doctor | Get own appointments (query: `status`, `page`, `limit`) |
| GET | `/api/v1/appointments/:id` | Patient/Doctor | Get appointment by ID |
| PATCH | `/api/v1/appointments/:id/confirm` | Doctor | Confirm appointment |
| PATCH | `/api/v1/appointments/:id/complete` | Doctor | Complete appointment (with notes) |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient/Doctor | Cancel appointment |

## Models

### Doctor
```javascript
{
  user: ObjectId (ref: User),
  specialization: String,
  qualifications: [{ degree, institution, year }],
  experience: Number,
  bio: String,
  consultationFee: Number,
  languages: [String],
  isVerified: Boolean,
  isAvailable: Boolean
}
```

### Availability
```javascript
{
  doctor: ObjectId (ref: Doctor),
  dayOfWeek: Number (0-6, Sunday-Saturday),
  startTime: String (HH:MM),
  endTime: String (HH:MM),
  isAvailable: Boolean
}
```

### Appointment
```javascript
{
  doctor: ObjectId (ref: Doctor),
  patient: ObjectId (ref: User),
  appointmentDate: Date,
  appointmentTime: String (HH:MM),
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled',
  reason: String,
  notes: String,
  consultationFee: Number,
  cancelledBy: 'Patient' | 'Doctor' | 'Admin',
  cancellationReason: String
}
```

## Validation

All endpoints include comprehensive validation:
- Doctor profile: specialization, qualifications, fees, etc.
- Availability: day of week (0-6), time format (HH:MM), end > start
- Appointments: doctor ID, date/time format, reason length

## Business Logic

1. **Appointment Booking**:
   - Checks doctor availability
   - Validates time slot is within doctor's schedule
   - Prevents double-booking
   - Sets consultation fee from doctor profile

2. **Status Flow**:
   - `Pending` → `Confirmed` (by doctor)
   - `Confirmed` → `Completed` (by doctor) or `Cancelled` (by either)
   - Cannot cancel completed appointments

3. **Access Control**:
   - Patients can only create/view their own appointments
   - Doctors can only manage their own appointments
   - Public can view doctor profiles and availability

## File Structure

```
src/
├── models/
│   ├── Doctor.js           # Doctor profile model
│   ├── Availability.js     # Availability schedule model
│   └── Appointment.js      # Appointment model
├── controllers/
│   ├── doctorController.js      # Doctor profile CRUD
│   ├── availabilityController.js # Availability CRUD
│   └── appointmentController.js  # Appointment management
├── routes/
│   ├── doctors.js          # Doctor & availability routes
│   └── appointments.js     # Appointment routes
└── middleware/
    └── validation.js       # Validation rules (extended)
```

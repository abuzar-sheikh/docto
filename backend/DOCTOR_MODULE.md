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

# Patient Module Documentation

## ✅ Complete Features

### 1. **Doctor Listing**
- Browse available doctors (public endpoint)
- Filter by specialization
- View doctor details with full availability schedule
- See consultation fees and basic info

### 2. **Appointment Booking**
- Book appointments with available doctors
- Automatic validation of doctor availability
- Time slot conflict detection
- View and manage own appointments
- Cancel appointments

### 3. **Lab Report Upload**
- Upload lab reports (PDF, DOC, DOCX, images)
- Link reports to doctors/appointments
- View and manage lab reports
- Delete pending reports
- Status tracking: Pending → Reviewed → Archived

## File Upload

### Supported Formats
- **Documents**: PDF, DOC, DOCX
- **Images**: JPEG, PNG, GIF, WEBP (for scanned reports)

## Validation

### Lab Report Upload
- **reportName**: Required, max 200 chars
- **reportType**: Required, max 100 chars
- **testDate**: Required, valid ISO 8601 date
- **doctorId**: Optional, valid MongoDB ObjectId
- **appointmentId**: Optional, valid MongoDB ObjectId (must belong to patient)
- **notes**: Optional, max 1000 chars
- **File**: Required, must be PDF/DOC/DOCX/image, max 5MB

## Business Logic

### Doctor Listing
- Only shows doctors with `isAvailable: true`
- Includes availability schedule for each doctor
- Filters by specialization (case-insensitive regex)

### Appointment Booking
- Validates doctor availability on requested day
- Checks time slot is within doctor's schedule
- Prevents double-booking
- Sets consultation fee from doctor profile

### Lab Report Management
- Patients can only upload/view/delete their own reports
- Reports can be linked to doctors/appointments
- Only pending reports can be deleted
- File deletion removes physical file from filesystem
- Doctors can review reports assigned to them
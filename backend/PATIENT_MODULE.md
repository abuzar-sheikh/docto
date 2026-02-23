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

## API Endpoints

### Doctor Listing (Public)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/patients/doctors` | Public | List available doctors with availability (query: `specialization`, `isAvailable`, `page`, `limit`) |
| GET | `/api/v1/patients/doctors/:id` | Public | Get doctor details with full availability |

### Appointment Booking (Patient)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/appointments` | Patient | Create appointment (see Appointment Module) |
| GET | `/api/v1/appointments/my-appointments` | Patient | Get own appointments |
| GET | `/api/v1/appointments/:id` | Patient | Get appointment by ID |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient | Cancel appointment |

### Lab Reports (Patient)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/patients/lab-reports` | Patient | Upload lab report (multipart/form-data) |
| GET | `/api/v1/patients/lab-reports` | Patient | Get own lab reports (query: `status`, `page`, `limit`) |
| GET | `/api/v1/patients/lab-reports/:id` | Patient | Get lab report by ID |
| DELETE | `/api/v1/patients/lab-reports/:id` | Patient | Delete pending lab report |

## Models

### LabReport
```javascript
{
  patient: ObjectId (ref: User),
  doctor: ObjectId (ref: Doctor, optional),
  appointment: ObjectId (ref: Appointment, optional),
  reportName: String,
  reportType: String,
  filePath: String,
  fileName: String,
  fileSize: Number,
  mimeType: String,
  testDate: Date,
  status: 'Pending' | 'Reviewed' | 'Archived',
  notes: String,
  reviewedBy: ObjectId (ref: Doctor),
  reviewedAt: Date
}
```

## File Upload

### Supported Formats
- **Documents**: PDF, DOC, DOCX
- **Images**: JPEG, PNG, GIF, WEBP (for scanned reports)

### Upload Endpoint
```
POST /api/v1/patients/lab-reports
Content-Type: multipart/form-data

Fields:
- labReport: File (required)
- reportName: String (required)
- reportType: String (required)
- testDate: ISO 8601 date (required)
- doctorId: ObjectId (optional)
- appointmentId: ObjectId (optional)
- notes: String (optional)
```

### File Storage
- Files stored in `UPLOAD_DIR` (default: `./uploads`)
- Unique filenames: `labReport-{timestamp}-{random}.{ext}`
- Max file size: 5MB (configurable via `MAX_FILE_SIZE`)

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

## Access Control

- **Public**: Doctor listing
- **Patient Only**: Lab report upload, view own reports
- **Patient/Doctor**: View appointments (own only)
- **Patient**: Cancel own appointments

## File Structure

```
src/
├── models/
│   └── LabReport.js          # Lab report model
├── controllers/
│   └── patientController.js # Doctor listing, lab reports
├── routes/
│   └── patients.js           # Patient routes
└── middleware/
    └── upload.js             # Enhanced for lab reports (PDF/DOC)
```

## Example Requests

### Upload Lab Report
```bash
POST /api/v1/patients/lab-reports
Authorization: Bearer <token>
Content-Type: multipart/form-data

labReport: <file>
reportName: Blood Test Results
reportType: Complete Blood Count
testDate: 2026-02-20
doctorId: 507f1f77bcf86cd799439011
notes: Routine checkup
```

### Get Doctors
```bash
GET /api/v1/patients/doctors?specialization=Cardiology&page=1&limit=10
```

### Get Lab Reports
```bash
GET /api/v1/patients/lab-reports?status=Pending&page=1&limit=20
Authorization: Bearer <token>
```

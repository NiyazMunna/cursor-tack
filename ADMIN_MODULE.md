# Admin Module Documentation

## Overview

Complete Admin module for managing clinics, doctors, and doctor-clinic assignments with full CRUD operations.

## Features

### ✅ Clinic Management
- **Create** new clinics
- **Edit** existing clinics
- **Delete** clinics
- **View** all clinics in table format

### ✅ Doctor Management
- **Create** new doctors
- **Edit** existing doctors
- **Delete** doctors
- **View** all doctors with status indicators
- **Toggle** active/inactive status

### ✅ Doctor-Clinic Assignment
- **Assign** doctors to clinics
- **Set** primary clinic for doctors
- **Configure** consultation fees
- **Set** availability (days of week + time slots)
- **Edit** existing assignments
- **Delete** assignments

## File Structure

```
src/
├── app/admin/
│   └── page.tsx                    # Main admin dashboard
├── components/admin/
│   ├── ClinicForm.tsx              # Clinic form with React Hook Form
│   ├── DoctorForm.tsx              # Doctor form with React Hook Form
│   └── DoctorClinicAssignmentForm.tsx  # Assignment form
└── lib/database/
    └── queries.ts                   # CRUD functions (updated)
```

## Components

### ClinicForm
- React Hook Form integration
- Validation for all fields
- Email format validation
- Textarea for address

### DoctorForm
- React Hook Form integration
- Specialization field
- Active/inactive toggle
- Email and phone validation

### DoctorClinicAssignmentForm
- Doctor selection dropdown
- Clinic selection dropdown
- Primary clinic checkbox
- Consultation fee input
- Available days (multi-select checkboxes)
- Start/end time inputs
- Full validation

## Database Operations

### Clinics
```typescript
getClinics()              // Get all clinics
getClinicById(id)         // Get clinic by ID
createClinic(data)        // Create new clinic
updateClinic(id, data)    // Update clinic
deleteClinic(id)          // Delete clinic
```

### Doctors
```typescript
getDoctors(clinicId?)     // Get all doctors (optionally filtered)
getDoctorById(id)         // Get doctor by ID
createDoctor(data)        // Create new doctor
updateDoctor(id, data)    // Update doctor
deleteDoctor(id)          // Delete doctor
```

### Doctor-Clinic Assignments
```typescript
getDoctorClinicMaps(filters?)    // Get all assignments
getDoctorClinicMapById(id)       // Get assignment by ID
createDoctorClinicMap(data)      // Create assignment
updateDoctorClinicMap(id, data)  // Update assignment
deleteDoctorClinicMap(id)        // Delete assignment
```

## UI Features

### Tabbed Interface
- **Clinics Tab**: Manage all clinics
- **Doctors Tab**: Manage all doctors
- **Assignments Tab**: Manage doctor-clinic relationships

### Tables
- Responsive design with horizontal scroll
- Action buttons (Edit/Delete)
- Status indicators (Active/Inactive, Primary)
- Empty states with helpful messages

### Forms
- Modal-style forms
- Loading states during submission
- Error handling and display
- Cancel functionality
- Form validation with error messages

## Usage Example

### Creating a Clinic
1. Navigate to Admin Dashboard
2. Click "Clinics" tab
3. Click "Add Clinic" button
4. Fill in form:
   - Name: "City Hospital"
   - Address: "123 Main St"
   - Phone: "+1234567890"
   - Email: "info@cityhospital.com"
5. Click "Create Clinic"

### Creating a Doctor
1. Click "Doctors" tab
2. Click "Add Doctor" button
3. Fill in form:
   - Name: "Dr. John Smith"
   - Email: "john@example.com"
   - Phone: "+1234567891"
   - Specialization: "Cardiology"
   - Active: ✓
4. Click "Create Doctor"

### Assigning Doctor to Clinic
1. Click "Assignments" tab
2. Click "Assign Doctor to Clinic" button
3. Fill in form:
   - Doctor: Select from dropdown
   - Clinic: Select from dropdown
   - Primary: ✓ (if primary clinic)
   - Consultation Fee: 100.00
   - Available Days: Monday, Tuesday, Wednesday
   - Start Time: 09:00
   - End Time: 17:00
4. Click "Create Assignment"

## Form Validation

### Clinic Form
- ✅ Name: Required
- ✅ Address: Required
- ✅ Phone: Required
- ✅ Email: Required, valid email format

### Doctor Form
- ✅ Name: Required
- ✅ Email: Required, valid email format
- ✅ Phone: Required
- ✅ Specialization: Required
- ✅ Active: Boolean (default: true)

### Assignment Form
- ✅ Doctor: Required
- ✅ Clinic: Required
- ✅ Available Days: At least one day required
- ✅ Start Time: Required
- ✅ End Time: Required
- ✅ Consultation Fee: Optional (number)

## Error Handling

- All operations wrapped in try-catch
- User-friendly error messages
- Console logging for debugging
- Confirmation dialogs for deletions

## Data Flow

1. **Load Data**: Fetch clinics, doctors, assignments on mount
2. **Form Submission**: Validate → Submit → Refresh data
3. **Delete**: Confirm → Delete → Refresh data
4. **Edit**: Load form with existing data → Update → Refresh

## Technologies Used

- **React Hook Form**: Form management and validation
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Supabase**: Database operations

## Future Enhancements

- [ ] Bulk operations (delete multiple)
- [ ] Search and filter functionality
- [ ] Pagination for large datasets
- [ ] Export to CSV/Excel
- [ ] Advanced availability scheduling
- [ ] Doctor schedule calendar view
- [ ] Audit log for changes

## Testing Checklist

- [x] Create clinic
- [x] Edit clinic
- [x] Delete clinic
- [x] Create doctor
- [x] Edit doctor
- [x] Delete doctor
- [x] Create assignment
- [x] Edit assignment
- [x] Delete assignment
- [x] Form validation
- [x] Error handling
- [x] Loading states

## Notes

- All forms use React Hook Form for better performance
- Forms are reusable components
- Database operations are centralized in `queries.ts`
- Type safety ensured with TypeScript interfaces
- Clean separation of concerns

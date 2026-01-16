'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/shared/Button';
import type { Doctor, Clinic, DoctorClinicMap, DayOfWeek } from '@/types/database.types';

interface AssignmentFormData {
  doctor_id: string;
  clinic_id: string;
  is_primary: boolean;
  consultation_fee: number | null;
  available_days: DayOfWeek[];
  start_time: string;
  end_time: string;
}

interface DoctorClinicAssignmentFormProps {
  assignment?: DoctorClinicMap | null;
  doctors: Doctor[];
  clinics: Clinic[];
  onSubmit: (data: AssignmentFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const DAYS_OF_WEEK: { value: DayOfWeek; label: string }[] = [
  { value: 'monday', label: 'Monday' },
  { value: 'tuesday', label: 'Tuesday' },
  { value: 'wednesday', label: 'Wednesday' },
  { value: 'thursday', label: 'Thursday' },
  { value: 'friday', label: 'Friday' },
  { value: 'saturday', label: 'Saturday' },
  { value: 'sunday', label: 'Sunday' },
];

export function DoctorClinicAssignmentForm({
  assignment,
  doctors,
  clinics,
  onSubmit,
  onCancel,
  isLoading,
}: DoctorClinicAssignmentFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AssignmentFormData>({
    defaultValues: assignment
      ? {
          doctor_id: assignment.doctor_id,
          clinic_id: assignment.clinic_id,
          is_primary: assignment.is_primary,
          consultation_fee: assignment.consultation_fee || null,
          available_days: assignment.available_days || [],
          start_time: assignment.start_time || '09:00',
          end_time: assignment.end_time || '17:00',
        }
      : {
          doctor_id: '',
          clinic_id: '',
          is_primary: false,
          consultation_fee: null,
          available_days: [],
          start_time: '09:00',
          end_time: '17:00',
        },
  });

  const selectedDays = watch('available_days') || [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Doctor <span className="text-red-500">*</span>
        </label>
        <select
          {...register('doctor_id', { required: 'Doctor is required' })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.doctor_id ? 'border-red-500' : 'border-gray-300'
          }`}
          disabled={!!assignment}
        >
          <option value="">Select a doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} - {doctor.specialization}
            </option>
          ))}
        </select>
        {errors.doctor_id && (
          <p className="mt-1 text-sm text-red-600">{errors.doctor_id.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Clinic <span className="text-red-500">*</span>
        </label>
        <select
          {...register('clinic_id', { required: 'Clinic is required' })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.clinic_id ? 'border-red-500' : 'border-gray-300'
          }`}
          disabled={!!assignment}
        >
          <option value="">Select a clinic</option>
          {clinics.map((clinic) => (
            <option key={clinic.id} value={clinic.id}>
              {clinic.name}
            </option>
          ))}
        </select>
        {errors.clinic_id && (
          <p className="mt-1 text-sm text-red-600">{errors.clinic_id.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            {...register('is_primary')}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-gray-700">Primary Clinic</span>
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Consultation Fee
        </label>
        <input
          type="number"
          step="0.01"
          min="0"
          {...register('consultation_fee', { valueAsNumber: true })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="0.00"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Available Days <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {DAYS_OF_WEEK.map((day) => (
            <label
              key={day.value}
              className="flex items-center space-x-2 p-2 border rounded-lg cursor-pointer hover:bg-gray-50"
            >
              <input
                type="checkbox"
                value={day.value}
                {...register('available_days', { required: 'Select at least one day' })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{day.label}</span>
            </label>
          ))}
        </div>
        {errors.available_days && (
          <p className="mt-1 text-sm text-red-600">{errors.available_days.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            {...register('start_time', { required: 'Start time is required' })}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.start_time ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.start_time && (
            <p className="mt-1 text-sm text-red-600">{errors.start_time.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Time <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            {...register('end_time', { required: 'End time is required' })}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.end_time ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.end_time && (
            <p className="mt-1 text-sm text-red-600">{errors.end_time.message}</p>
          )}
        </div>
      </div>

      <div className="flex space-x-3 pt-4">
        <Button type="submit" isLoading={isLoading} className="flex-1">
          {assignment ? 'Update Assignment' : 'Create Assignment'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

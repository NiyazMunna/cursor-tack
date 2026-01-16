'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import type { Doctor, Clinic } from '@/types/database.types';

interface DoctorFormData {
  name: string;
  email: string;
  phone: string;
  specialization: string;
  is_active: boolean;
}

interface DoctorFormProps {
  doctor?: Doctor | null;
  clinics: Clinic[];
  onSubmit: (data: DoctorFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function DoctorForm({ doctor, clinics, onSubmit, onCancel, isLoading }: DoctorFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DoctorFormData>({
    defaultValues: doctor || {
      name: '',
      email: '',
      phone: '',
      specialization: '',
      is_active: true,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Doctor Name"
        {...register('name', { required: 'Doctor name is required' })}
        error={errors.name?.message}
      />

      <Input
        label="Email"
        type="email"
        {...register('email', { 
          required: 'Email is required',
          pattern: {
            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
            message: 'Invalid email address',
          },
        })}
        error={errors.email?.message}
      />

      <Input
        label="Phone"
        type="tel"
        {...register('phone', { required: 'Phone is required' })}
        error={errors.phone?.message}
      />

      <Input
        label="Specialization"
        {...register('specialization', { required: 'Specialization is required' })}
        error={errors.specialization?.message}
        placeholder="e.g., Cardiology, Pediatrics"
      />

      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            {...register('is_active')}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-gray-700">Active</span>
        </label>
      </div>

      <div className="flex space-x-3 pt-4">
        <Button type="submit" isLoading={isLoading} className="flex-1">
          {doctor ? 'Update Doctor' : 'Create Doctor'}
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

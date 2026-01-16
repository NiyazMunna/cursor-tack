'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import type { Clinic } from '@/types/database.types';

interface ClinicFormData {
  name: string;
  address: string;
  phone: string;
  email: string;
}

interface ClinicFormProps {
  clinic?: Clinic | null;
  onSubmit: (data: ClinicFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ClinicForm({ clinic, onSubmit, onCancel, isLoading }: ClinicFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClinicFormData>({
    defaultValues: clinic || {
      name: '',
      address: '',
      phone: '',
      email: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Clinic Name"
        {...register('name', { required: 'Clinic name is required' })}
        error={errors.name?.message}
      />
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Address
        </label>
        <textarea
          {...register('address', { required: 'Address is required' })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.address ? 'border-red-500' : 'border-gray-300'
          }`}
          rows={3}
        />
        {errors.address && (
          <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
        )}
      </div>

      <Input
        label="Phone"
        type="tel"
        {...register('phone', { required: 'Phone is required' })}
        error={errors.phone?.message}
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

      <div className="flex space-x-3 pt-4">
        <Button type="submit" isLoading={isLoading} className="flex-1">
          {clinic ? 'Update Clinic' : 'Create Clinic'}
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

'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Layout } from '@/components/shared/Layout';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import { useRouteProtection } from '@/lib/auth/route-protection';
import { useAuthStore } from '@/lib/auth/auth-store';
import { getClinics, getDoctors } from '@/lib/database/queries';
import { bookToken, Token } from '@/lib/database/queue-queries';
import { supabase } from '@/lib/supabase/client';
import type { Clinic, Doctor } from '@/types/database.types';

type BookingStep = 'select-clinic' | 'select-doctor' | 'enter-details' | 'confirmation';

export default function PatientPage() {
    // Protect route
    useRouteProtection('patient');
    const { user } = useAuthStore();
    const searchParams = useSearchParams();

    // UI State
    const [currentStep, setCurrentStep] = useState<BookingStep>('select-clinic');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Data State
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);

    // Selection State
    const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [bookedToken, setBookedToken] = useState<Token | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        age: '',
        problem: '',
        phone: ''
    });

    useEffect(() => {
        loadClinics();
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                phone: user.phone || ''
            }));
        }
    }, [user]);

    // Handle deep linking for clinic_id
    useEffect(() => {
        const clinicId = searchParams.get('clinic_id');
        if (clinicId && clinics.length > 0 && currentStep === 'select-clinic') {
            const clinic = clinics.find(c => c.id === clinicId);
            if (clinic) {
                handleClinicSelect(clinic);
            }
        }
    }, [clinics, searchParams]);

    const loadClinics = async () => {
        try {
            setLoading(true);
            const data = await getClinics();
            setClinics(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleClinicSelect = async (clinic: Clinic) => {
        setSelectedClinic(clinic);
        setLoading(true);
        try {
            const allDoctors = await getDoctors(clinic.id);
            setDoctors(allDoctors.filter(d => d.is_active));
            setCurrentStep('select-doctor');
        } catch (err: any) {
            setError('Failed to load doctors: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDoctorSelect = (doctor: Doctor) => {
        setSelectedDoctor(doctor);
        setCurrentStep('enter-details');
    };

    const handleBookingSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClinic || !selectedDoctor) return;

        setLoading(true);
        setError(null);

        try {
            const token = await bookToken({
                doctorId: selectedDoctor.id,
                clinicId: selectedClinic.id,
                patientName: formData.name,
                patientAge: parseInt(formData.age),
                problem: formData.problem,
                phone: formData.phone,
                email: user?.email || undefined
            });

            setBookedToken(token);
            setCurrentStep('confirmation');
        } catch (err: any) {
            setError(err.message || 'Failed to book token');
        } finally {
            setLoading(false);
        }
    };

    const resetBooking = () => {
        setBookedToken(null);
        setSelectedDoctor(null);
        setCurrentStep('select-doctor');
        setError(null);
    };

    const startOver = () => {
        setBookedToken(null);
        setSelectedClinic(null);
        setSelectedDoctor(null);
        setCurrentStep('select-clinic');
        setError(null);
    };

    // Component: Progress Steps
    const Steps = () => {
        const steps = ['Clinic', 'Doctor', 'Details', 'Token'];
        const currentIdx = ['select-clinic', 'select-doctor', 'enter-details', 'confirmation'].indexOf(currentStep);

        return (
            <div className="mb-8 overflow-x-auto">
                <div className="flex items-center justify-between min-w-[300px]">
                    {steps.map((label, idx) => (
                        <div key={label} className="flex flex-col items-center relative z-10 w-full">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${idx <= currentIdx ? 'bg-blue-600 text-white shadow-lg scale-110' : 'bg-gray-200 text-gray-400'
                                }`}>
                                {idx + 1}
                            </div>
                            <span className={`text-xs mt-2 font-medium ${idx <= currentIdx ? 'text-blue-600' : 'text-gray-400'
                                }`}>
                                {label}
                            </span>
                            {/* Connector Line (except for last item) */}
                            {idx < steps.length - 1 && (
                                <div className={`absolute top-4 left-1/2 w-full h-0.5 -z-10 ${idx < currentIdx ? 'bg-blue-600' : 'bg-gray-200'
                                    }`} />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <Layout title="Book Appointment">
            <div className="max-w-xl mx-auto p-4 sm:p-6 pb-24 sm:pb-6">
                <Steps />

                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl border border-red-200 shadow-sm animate-in fade-in slide-in-from-top-2">
                        {error}
                    </div>
                )}

                {/* Step 1: Select Clinic */}
                {currentStep === 'select-clinic' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex justify-between items-center mb-2">
                            <h2 className="text-xl font-bold text-gray-900">Select Clinic</h2>
                            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{clinics.length} Available</span>
                        </div>

                        {loading ? (
                            // Loading Skeletons
                            [1, 2, 3].map(i => (
                                <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
                            ))
                        ) : clinics.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <p className="text-gray-500">No clinics found.</p>
                            </div>
                        ) : (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {clinics.map(clinic => (
                                    <button
                                        key={clinic.id}
                                        onClick={() => handleClinicSelect(clinic)}
                                        className="text-left p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-500 hover:-translate-y-0.5 transition-all active:scale-95 group"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m8-2a2 2 0 00-2-2H9a2 2 0 00-2 2h6a2 2 0 00 2 2v2m2 4h10m0 0l3-3m-3 3l-3-3m-12 4v1a3 3 0 003 3h10a3 3 0 003-3v-1m-15 2a5 5 0 0010 0" />
                                                </svg>
                                            </div>
                                        </div>
                                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">{clinic.name}</h3>
                                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{clinic.address}</p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Step 2: Select Doctor */}
                {currentStep === 'select-doctor' && selectedClinic && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Select Doctor</h2>
                                <p className="text-xs text-blue-600 font-medium">{selectedClinic.name}</p>
                            </div>
                            <button onClick={startOver} className="text-sm text-gray-500 hover:text-gray-800 underline decoration-dotted">
                                Change Clinic
                            </button>
                        </div>

                        {loading ? (
                            [1, 2].map(i => (
                                <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
                            ))
                        ) : doctors.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <div className="text-4xl mb-2">👨‍⚕️</div>
                                <p className="text-gray-600 font-medium">No doctors available</p>
                                <p className="text-sm text-gray-400">Try checking another clinic.</p>
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                {doctors.map(doctor => (
                                    <button
                                        key={doctor.id}
                                        onClick={() => handleDoctorSelect(doctor)}
                                        className="w-full text-left p-4 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-500 transition-all active:scale-[0.98]"
                                    >
                                        <div className="flex gap-4 items-center">
                                            <div className="w-14 h-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl font-bold border-2 border-white shadow-sm shrink-0">
                                                {doctor.name.charAt(0)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-gray-900 truncate">{doctor.name}</h3>
                                                <p className="text-sm text-gray-500 truncate">{doctor.specialization}</p>
                                                <div className="flex items-center gap-1.5 mt-1.5">
                                                    <span className="relative flex h-2 w-2">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                                    </span>
                                                    <span className="text-xs font-medium text-green-700">Available Today</span>
                                                </div>
                                            </div>
                                            <div className="text-gray-300">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Step 3: Enter Details */}
                {currentStep === 'enter-details' && selectedDoctor && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex items-center gap-3 mb-6">
                            <button onClick={() => setCurrentStep('select-doctor')} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <h2 className="text-xl font-bold text-gray-900">Your Details</h2>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 opacity-50 pointer-events-none" />
                            <div className="relative z-10">
                                <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Appointment With</div>
                                <div className="text-lg font-bold text-gray-900">{selectedDoctor.name}</div>
                                <div className="text-sm text-blue-600 font-medium">{selectedDoctor.specialization}</div>
                            </div>
                        </div>

                        <form onSubmit={handleBookingSubmit} className="space-y-4">
                            <Input
                                label="Patient Name"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="Full Name"
                                className="bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Age"
                                    type="number"
                                    value={formData.age}
                                    onChange={e => setFormData({ ...formData, age: e.target.value })}
                                    required
                                    placeholder="Years"
                                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                                />
                                <Input
                                    label="Phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    required
                                    placeholder="Number"
                                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-gray-700 pl-1">
                                    Problem
                                </label>
                                <textarea
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                                    rows={3}
                                    value={formData.problem}
                                    onChange={e => setFormData({ ...formData, problem: e.target.value })}
                                    placeholder="Brief description..."
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full h-14 text-lg font-bold rounded-xl shadow-lg mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99] transition-all"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Processing...
                                    </span>
                                ) : 'Confirm Booking'}
                            </Button>
                        </form>
                    </div>
                )}

                {/* Step 4: Confirmation */}
                {currentStep === 'confirmation' && bookedToken && (
                    <div className="text-center pt-8 animate-in zoom-in duration-500">
                        <div className="relative inline-block mb-8">
                            <span className="absolute inset-0 animate-ping rounded-full bg-green-400 opacity-20"></span>
                            <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center shadow-xl relative z-10 mx-auto">
                                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>

                        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Booked!</h2>
                        <p className="text-gray-500 mb-10">Your consultation is confirmed.</p>

                        <div className="bg-white p-8 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-gray-100 mb-8 relative overflow-hidden group hover:shadow-[0_20px_50px_-10px_rgba(0,0,0,0.15)] transition-all">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

                            <div className="uppercase text-xs font-bold text-gray-400 tracking-widest mb-2">Token Number</div>
                            <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-indigo-600 mb-4 animate-bounce">
                                #{bookedToken.token_number}
                            </div>

                            <div className="flex flex-col gap-1 text-sm text-gray-500">
                                <span>Please arrive 15 mins early</span>
                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-yellow-100 text-yellow-800 mx-auto`}>
                                    {bookedToken.status}
                                </span>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-2xl p-4 text-left space-y-3 mb-8 text-sm">
                            <div className="flex justify-between border-b border-gray-200 pb-2">
                                <span className="text-gray-500">Patient</span>
                                <span className="font-semibold">{bookedToken.patient_name}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-200 pb-2">
                                <span className="text-gray-500">Doctor</span>
                                <span className="font-semibold">{selectedDoctor?.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Clinic</span>
                                <span className="font-semibold">{selectedClinic?.name}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <Button onClick={startOver} variant="outline" className="h-12 border-gray-300">
                                Home
                            </Button>
                            <Button onClick={resetBooking} className="h-12 bg-gray-900 text-white hover:bg-black">
                                Book Again
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

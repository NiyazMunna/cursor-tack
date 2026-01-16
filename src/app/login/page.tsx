'use client';

/**
 * ============================================================================
 * LOGIN PAGE - MOCK OTP AUTHENTICATION (POC ONLY)
 * ============================================================================
 * 
 * ⚠️ WARNING: This is a POC implementation. DO NOT use in production!
 * 
 * Flow:
 * 1. Enter phone number
 * 2. Generate 6-digit OTP (shown on screen)
 * 3. Enter OTP to verify
 * 4. Create/fetch user from Supabase
 * 5. Save session locally
 * 
 * Role Logic (POC ONLY):
 * - Phone starts with 999 → Admin
 * - Phone starts with 888 → Doctor
 * - Others → Patient
 */

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/auth/auth-store';
import { requestOTP, verifyOTP } from '@/lib/auth/mock-auth';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, setUser } = useAuthStore();
    const [step, setStep] = useState<'phone' | 'otp-verify'>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [generatedOTP, setGeneratedOTP] = useState<string | null>(null);
    const [detectedRole, setDetectedRole] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Redirect if already logged in
        if (user) {
            const redirect = searchParams.get('redirect') || `/${user.role}`;
            router.push(redirect);
        }
    }, [user, router, searchParams]);

    const handleRequestOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setGeneratedOTP(null);
        setDetectedRole(null);

        if (!phone) {
            setError('Please enter phone number');
            setLoading(false);
            return;
        }

        // POC ONLY: Generate OTP and show on screen
        const result = requestOTP({ phone });

        if (result.success && result.otp) {
            setGeneratedOTP(result.otp);
            setDetectedRole(result.role || null);
            setStep('otp-verify');
        } else {
            setError(result.message);
        }

        setLoading(false);
    };

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!otp || !phone) {
            setError('Please enter OTP');
            setLoading(false);
            return;
        }

        // POC ONLY: Verify OTP and create/fetch user
        const result = await verifyOTP({ phone, otp });

        if (result.success && result.user) {
            setUser(result.user);
            const redirect = searchParams.get('redirect') || `/${result.user.role}`;
            router.push(redirect);
        } else {
            setError(result.message);
        }

        setLoading(false);
    };

    const getRoleDescription = (role: string | null) => {
        switch (role) {
            case 'admin':
                return 'Admin (phone starts with 999)';
            case 'doctor':
                return 'Doctor (phone starts with 888)';
            case 'patient':
                return 'Patient (other phone numbers)';
            default:
                return '';
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        QUE SYSTEM
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Clinic Queue Management
                    </p>
                    <div className="mt-2 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            ⚠️ POC Mode - Mock Authentication
                        </span>
                    </div>
                </div>

                <div className="bg-white py-8 px-6 shadow rounded-lg">
                    {step === 'phone' && (
                        <form onSubmit={handleRequestOTP} className="space-y-4">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    Enter Phone Number
                                </h3>
                                <Input
                                    label="Phone Number"
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="9991234567 (Admin) or 8881234567 (Doctor) or other (Patient)"
                                    required
                                />
                                <p className="mt-2 text-xs text-gray-500">
                                    <strong>POC Role Logic:</strong>
                                    <br />• Phone starting with <strong>999</strong> → Admin
                                    <br />• Phone starting with <strong>888</strong> → Doctor
                                    <br />• Other numbers → Patient
                                </p>
                            </div>
                            {error && (
                                <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>
                            )}
                            <Button type="submit" isLoading={loading} className="w-full">
                                Generate OTP
                            </Button>
                        </form>
                    )}

                    {step === 'otp-verify' && (
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    OTP Generated
                                </h3>
                                {detectedRole && (
                                    <p className="text-sm text-gray-600 mb-4">
                                        Detected Role: <span className="font-semibold capitalize">{getRoleDescription(detectedRole)}</span>
                                    </p>
                                )}

                                {/* POC ONLY: Display OTP on screen */}
                                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-4">
                                    <p className="text-sm text-gray-700 mb-2">Your OTP Code:</p>
                                    <div className="text-center">
                                        <div className="inline-block bg-white px-6 py-3 rounded-lg border-2 border-blue-400">
                                            <span className="text-3xl font-mono font-bold text-blue-600">
                                                {generatedOTP}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-3 text-center">
                                        ⚠️ POC Mode: OTP is shown here (not sent via SMS)
                                    </p>
                                </div>

                                <form onSubmit={handleVerifyOTP} className="space-y-4">
                                    <Input
                                        label="Enter OTP"
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="Enter 6-digit OTP"
                                        maxLength={6}
                                        required
                                        className="text-center text-2xl font-mono"
                                    />
                                    {error && (
                                        <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>
                                    )}
                                    <div className="flex space-x-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setStep('phone');
                                                setOtp('');
                                                setGeneratedOTP(null);
                                                setDetectedRole(null);
                                                setError('');
                                            }}
                                            className="flex-1"
                                        >
                                            Back
                                        </Button>
                                        <Button type="submit" isLoading={loading} className="flex-1">
                                            Verify & Login
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>

                {/* POC Warning Footer */}
                <div className="text-center">
                    <p className="text-xs text-gray-500">
                        ⚠️ This is a POC implementation. Authentication is not secure.
                        <br />
                        Do not use in production without proper security measures.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        }>
            <LoginForm />
        </Suspense>
    );
}

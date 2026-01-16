'use client';

/**
 * Doctor Dashboard - Queue Management
 * 
 * Features:
 * - View today's queue
 * - Call next token
 * - Skip token
 * - Mark completed
 * - Live queue updates (prepared for real-time)
 */

import { useState, useEffect } from 'react';
import { Layout } from '@/components/shared/Layout';
import { Button } from '@/components/shared/Button';
import { useRouteProtection } from '@/lib/auth/route-protection';
import { useAuthStore } from '@/lib/auth/auth-store';
import {
    getTodayQueue,
    getTodayTokens,
    getNextWaitingToken,
    callNextToken,
    skipToken,
    completeToken,
    getOrCreateQueue,
} from '@/lib/database/queue-queries';
import { supabase } from '@/lib/supabase/client';
import { getDoctorClinicMaps, getDoctorByUserId, getDoctorByEmail } from '@/lib/database/queries';
import type { Token, Queue } from '@/lib/database/queue-queries';

export default function DoctorPage() {
    useRouteProtection('doctor');

    const { user } = useAuthStore();
    const [doctorId, setDoctorId] = useState<string | null>(null);
    const [queue, setQueue] = useState<Queue | null>(null);
    const [tokens, setTokens] = useState<Token[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [currentServing, setCurrentServing] = useState<Token | null>(null);

    useEffect(() => {
        if (user) {
            loadDoctorId();
        }
    }, [user]);

    useEffect(() => {
        if (doctorId) {
            loadQueue();
            // TODO: Setup real-time subscription here
            // setupRealtimeSubscription();
        }
    }, [doctorId]);

    const loadDoctorId = async () => {
        if (!user) return;

        try {
            // Try to find doctor by user_id first
            let doctor = await getDoctorByUserId(user.id);

            // Fallback to email if user_id not found
            if (!doctor && user.email) {
                doctor = await getDoctorByEmail(user.email);
            }

            if (doctor) {
                setDoctorId(doctor.id);
            } else {
                console.warn('Doctor record not found for user. Please contact admin to link your account.');
                setDoctorId(null);
            }
        } catch (error) {
            console.error('Failed to load doctor ID:', error);
            setDoctorId(null);
        }
    };

    const loadQueue = async () => {
        if (!doctorId) return;

        try {
            setLoading(true);

            // Get doctor's primary clinic
            const assignments = await getDoctorClinicMaps({ doctorId });
            const primaryClinic = assignments.find((a) => a.is_primary)?.clinic_id || assignments[0]?.clinic_id;

            if (!primaryClinic) {
                console.warn('No clinic assigned to doctor');
                setTokens([]);
                setQueue(null);
                return;
            }

            // Get or create today's queue
            const today = new Date().toISOString().split('T')[0];
            const queueData = await getOrCreateQueue(doctorId, primaryClinic, today);
            setQueue(queueData);

            // Get tokens
            const tokensData = await getTodayTokens(doctorId);
            setTokens(tokensData);

            // Find currently serving token
            const serving = tokensData.find((t) => t.status === 'serving');
            setCurrentServing(serving || null);
        } catch (error) {
            console.error('Failed to load queue:', error);
            alert('Failed to load queue. Check console for details.');
        } finally {
            setLoading(false);
        }
    };

    // TODO: Real-time subscription setup
    // const setupRealtimeSubscription = () => {
    //   if (!doctorId || !queue) return;
    //
    //   const channel = supabase
    //     .channel(`doctor-queue-${doctorId}`)
    //     .on(
    //       'postgres_changes',
    //       {
    //         event: '*',
    //         schema: 'public',
    //         table: 'tokens',
    //         filter: `queue_id=eq.${queue.id}`,
    //       },
    //       () => {
    //         loadQueue();
    //       }
    //     )
    //     .subscribe();
    //
    //   return () => {
    //     supabase.removeChannel(channel);
    //   };
    // };

    const handleCallNext = async () => {
        if (!queue) return;

        try {
            setActionLoading('call-next');
            const nextToken = await getNextWaitingToken(queue.id);

            if (!nextToken) {
                alert('No tokens waiting in queue');
                return;
            }

            await callNextToken(nextToken.id);
            await loadQueue();
        } catch (error) {
            console.error('Failed to call next token:', error);
            alert('Failed to call next token. Check console for details.');
        } finally {
            setActionLoading(null);
        }
    };

    const handleSkip = async (tokenId: string) => {
        if (!confirm('Are you sure you want to skip this token?')) return;

        try {
            setActionLoading(tokenId);
            await skipToken(tokenId);
            await loadQueue();
        } catch (error) {
            console.error('Failed to skip token:', error);
            alert('Failed to skip token. Check console for details.');
        } finally {
            setActionLoading(null);
        }
    };

    const handleComplete = async (tokenId: string) => {
        try {
            setActionLoading(tokenId);
            await completeToken(tokenId);
            await loadQueue();
        } catch (error) {
            console.error('Failed to complete token:', error);
            alert('Failed to complete token. Check console for details.');
        } finally {
            setActionLoading(null);
        }
    };

    // Filter tokens by status
    const waitingTokens = tokens.filter((t) => t.status === 'waiting').sort((a, b) => a.token_number - b.token_number);
    const servingToken = tokens.find((t) => t.status === 'serving');
    const completedTokens = tokens.filter((t) => t.status === 'completed').sort((a, b) => a.token_number - b.token_number);
    const skippedTokens = tokens.filter((t) => t.status === 'skipped').sort((a, b) => a.token_number - b.token_number);

    if (loading) {
        return (
            <Layout title="Doctor Dashboard">
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading queue...</p>
                </div>
            </Layout>
        );
    }

    if (!doctorId) {
        return (
            <Layout title="Doctor Dashboard">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                    <h2 className="text-lg font-semibold text-yellow-800 mb-2">
                        Doctor Account Not Linked
                    </h2>
                    <p className="text-yellow-700">
                        Your user account is not linked to a doctor record. Please contact an administrator to set up your doctor profile.
                    </p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Doctor Dashboard">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Queue Management</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    <Button
                        onClick={handleCallNext}
                        isLoading={actionLoading === 'call-next'}
                        disabled={waitingTokens.length === 0 || !!servingToken}
                        className="px-6"
                    >
                        Call Next Token
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-600">Waiting</div>
                        <div className="text-2xl font-bold text-yellow-600">{waitingTokens.length}</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-600">Serving</div>
                        <div className="text-2xl font-bold text-blue-600">{servingToken ? 1 : 0}</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-600">Completed</div>
                        <div className="text-2xl font-bold text-green-600">{completedTokens.length}</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <div className="text-sm text-gray-600">Skipped</div>
                        <div className="text-2xl font-bold text-red-600">{skippedTokens.length}</div>
                    </div>
                </div>

                {/* Currently Serving */}
                {servingToken && (
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm opacity-90 mb-1">Currently Serving</div>
                                <div className="flex items-center space-x-4">
                                    <div className="text-4xl font-bold">{servingToken.token_number}</div>
                                    <div>
                                        <div className="text-xl font-semibold">{servingToken.patient_name}</div>
                                        {servingToken.patient_age && (
                                            <div className="text-sm opacity-90">Age: {servingToken.patient_age}</div>
                                        )}
                                        {servingToken.problem && (
                                            <div className="text-sm opacity-90 mt-1">Problem: {servingToken.problem}</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex space-x-2">
                                <Button
                                    variant="outline"
                                    onClick={() => handleSkip(servingToken.id)}
                                    isLoading={actionLoading === servingToken.id}
                                    className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                                >
                                    Skip
                                </Button>
                                <Button
                                    variant="success"
                                    onClick={() => handleComplete(servingToken.id)}
                                    isLoading={actionLoading === servingToken.id}
                                    className="bg-green-500 hover:bg-green-600"
                                >
                                    Complete
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Waiting Queue */}
                <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-lg font-semibold">Waiting Queue ({waitingTokens.length})</h2>
                    </div>
                    <div className="p-6">
                        {waitingTokens.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">No tokens waiting</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {waitingTokens.map((token) => (
                                    <div
                                        key={token.id}
                                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all"
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center justify-center w-10 h-10 bg-yellow-100 text-yellow-700 rounded-full font-bold">
                                                {token.token_number}
                                            </div>
                                            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                                                {token.appointment_type === 'walk_in' ? 'Walk-in' : 'Online'}
                                            </span>
                                        </div>
                                        <div className="font-medium text-gray-900">{token.patient_name}</div>
                                        {token.patient_age && (
                                            <div className="text-sm text-gray-600">Age: {token.patient_age}</div>
                                        )}
                                        {token.problem && (
                                            <div className="text-sm text-gray-500 mt-1 truncate" title={token.problem}>
                                                {token.problem}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Completed Today */}
                {completedTokens.length > 0 && (
                    <div className="bg-white rounded-lg shadow">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold">Completed Today ({completedTokens.length})</h2>
                        </div>
                        <div className="p-6">
                            <div className="flex flex-wrap gap-2">
                                {completedTokens.map((token) => (
                                    <div
                                        key={token.id}
                                        className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"
                                    >
                                        #{token.token_number} - {token.patient_name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Skipped Tokens */}
                {skippedTokens.length > 0 && (
                    <div className="bg-white rounded-lg shadow">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold">Skipped ({skippedTokens.length})</h2>
                        </div>
                        <div className="p-6">
                            <div className="flex flex-wrap gap-2">
                                {skippedTokens.map((token) => (
                                    <div
                                        key={token.id}
                                        className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium"
                                    >
                                        #{token.token_number} - {token.patient_name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {tokens.length === 0 && (
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <p className="text-gray-500 text-lg">No tokens in queue today</p>
                        <p className="text-gray-400 text-sm mt-2">Tokens will appear here when patients join the queue</p>
                    </div>
                )}
            </div>
        </Layout>
    );
}

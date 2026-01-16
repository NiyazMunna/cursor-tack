'use client';

import { useState, useEffect } from 'react';
import { QRCodeModal } from '@/components/admin/QRCodeModal';
import { Layout } from '@/components/shared/Layout';
import { Button } from '@/components/shared/Button';
import { useRouteProtection } from '@/lib/auth/route-protection';
import { ClinicForm } from '@/components/admin/ClinicForm';
import { DoctorForm } from '@/components/admin/DoctorForm';
import { DoctorClinicAssignmentForm } from '@/components/admin/DoctorClinicAssignmentForm';
import {
    getClinics,
    createClinic,
    updateClinic,
    deleteClinic,
    getDoctors,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    getDoctorClinicMaps,
    createDoctorClinicMap,
    updateDoctorClinicMap,
    deleteDoctorClinicMap,
} from '@/lib/database/queries';
import type { Clinic, Doctor, DoctorClinicMap } from '@/types/database.types';

type Tab = 'clinics' | 'doctors' | 'assignments';

export default function AdminPage() {
    useRouteProtection('admin');

    const [activeTab, setActiveTab] = useState<Tab>('clinics');
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [assignments, setAssignments] = useState<DoctorClinicMap[]>([]);
    const [loading, setLoading] = useState(true);

    // Form states
    const [showClinicForm, setShowClinicForm] = useState(false);
    const [showDoctorForm, setShowDoctorForm] = useState(false);
    const [showAssignmentForm, setShowAssignmentForm] = useState(false);

    // QR Modal State
    const [showQRModal, setShowQRModal] = useState(false);
    const [selectedQRClinic, setSelectedQRClinic] = useState<Clinic | null>(null);

    const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
    const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
    const [editingAssignment, setEditingAssignment] = useState<DoctorClinicMap | null>(null);
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [clinicsData, doctorsData, assignmentsData] = await Promise.all([
                getClinics(),
                getDoctors(),
                getDoctorClinicMaps(),
            ]);
            setClinics(clinicsData);
            setDoctors(doctorsData);
            setAssignments(assignmentsData);
        } catch (error) {
            console.error('Failed to load data:', error);
            alert('Failed to load data. Check console for details.');
        } finally {
            setLoading(false);
        }
    };

    // Clinic handlers
    const handleClinicSubmit = async (data: {
        name: string;
        address: string;
        phone: string;
        email: string;
    }) => {
        try {
            setFormLoading(true);
            if (editingClinic) {
                await updateClinic(editingClinic.id, data);
            } else {
                await createClinic(data);
            }
            await loadData();
            setShowClinicForm(false);
            setEditingClinic(null);
        } catch (error) {
            console.error('Failed to save clinic:', error);
            alert('Failed to save clinic. Check console for details.');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDeleteClinic = async (id: string) => {
        if (!confirm('Are you sure you want to delete this clinic?')) return;

        try {
            await deleteClinic(id);
            await loadData();
        } catch (error) {
            console.error('Failed to delete clinic:', error);
            alert('Failed to delete clinic. Check console for details.');
        }
    };

    // Doctor handlers
    const handleDoctorSubmit = async (data: {
        name: string;
        email: string;
        phone: string;
        specialization: string;
        is_active: boolean;
    }) => {
        try {
            setFormLoading(true);
            if (editingDoctor) {
                await updateDoctor(editingDoctor.id, data);
            } else {
                // Create doctor - clinic assignment done separately via doctor_clinic_map
                await createDoctor({
                    ...data,
                    clinic_id: clinics[0]?.id || '', // Use first clinic as default if available
                });
            }
            await loadData();
            setShowDoctorForm(false);
            setEditingDoctor(null);
        } catch (error) {
            console.error('Failed to save doctor:', error);
            alert('Failed to save doctor. Check console for details.');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDeleteDoctor = async (id: string) => {
        if (!confirm('Are you sure you want to delete this doctor?')) return;

        try {
            await deleteDoctor(id);
            await loadData();
        } catch (error) {
            console.error('Failed to delete doctor:', error);
            alert('Failed to delete doctor. Check console for details.');
        }
    };

    // Assignment handlers
    const handleAssignmentSubmit = async (data: {
        doctor_id: string;
        clinic_id: string;
        is_primary: boolean;
        consultation_fee: number | null;
        available_days: string[];
        start_time: string;
        end_time: string;
    }) => {
        try {
            setFormLoading(true);
            if (editingAssignment) {
                await updateDoctorClinicMap(editingAssignment.id, {
                    ...data,
                    available_days: data.available_days as any,
                });
            } else {
                await createDoctorClinicMap({
                    ...data,
                    available_days: data.available_days as any,
                });
            }
            await loadData();
            setShowAssignmentForm(false);
            setEditingAssignment(null);
        } catch (error) {
            console.error('Failed to save assignment:', error);
            alert('Failed to save assignment. Check console for details.');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDeleteAssignment = async (id: string) => {
        if (!confirm('Are you sure you want to delete this assignment?')) return;

        try {
            await deleteDoctorClinicMap(id);
            await loadData();
        } catch (error) {
            console.error('Failed to delete assignment:', error);
            alert('Failed to delete assignment. Check console for details.');
        }
    };

    if (loading) {
        return (
            <Layout title="Admin Dashboard">
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Admin Dashboard">
            <div className="space-y-6">
                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        {(['clinics', 'doctors', 'assignments'] as Tab[]).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${activeTab === tab
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Clinics Tab */}
                {activeTab === 'clinics' && (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold">Clinics</h2>
                            <Button
                                onClick={() => {
                                    setEditingClinic(null);
                                    setShowClinicForm(true);
                                }}
                            >
                                Add Clinic
                            </Button>
                        </div>

                        {showQRModal && selectedQRClinic && (
                            <QRCodeModal
                                clinicName={selectedQRClinic.name}
                                url={`${window.location.origin}/patient?clinic_id=${selectedQRClinic.id}`}
                                onClose={() => {
                                    setShowQRModal(false);
                                    setSelectedQRClinic(null);
                                }}
                            />
                        )}

                        {showClinicForm && (
                            <div className="bg-white p-6 rounded-lg shadow mb-6">
                                <h3 className="text-lg font-semibold mb-4">
                                    {editingClinic ? 'Edit Clinic' : 'New Clinic'}
                                </h3>
                                <ClinicForm
                                    clinic={editingClinic}
                                    onSubmit={handleClinicSubmit}
                                    onCancel={() => {
                                        setShowClinicForm(false);
                                        setEditingClinic(null);
                                    }}
                                    isLoading={formLoading}
                                />
                            </div>
                        )}

                        <div className="bg-white shadow rounded-lg overflow-hidden">
                            {clinics.length === 0 ? (
                                <div className="p-12 text-center text-gray-500">
                                    No clinics found. Create one to get started.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Name
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Address
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Phone
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Email
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {clinics.map((clinic) => (
                                                <tr key={clinic.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {clinic.name}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-500">{clinic.address}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {clinic.phone}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {clinic.email}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedQRClinic(clinic);
                                                                setShowQRModal(true);
                                                            }}
                                                            className="text-purple-600 hover:text-purple-900"
                                                        >
                                                            QR Code
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setEditingClinic(clinic);
                                                                setShowClinicForm(true);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-900"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteClinic(clinic.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Doctors Tab */}
                {activeTab === 'doctors' && (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold">Doctors</h2>
                            <Button
                                onClick={() => {
                                    setEditingDoctor(null);
                                    setShowDoctorForm(true);
                                }}
                            >
                                Add Doctor
                            </Button>
                        </div>

                        {showDoctorForm && (
                            <div className="bg-white p-6 rounded-lg shadow mb-6">
                                <h3 className="text-lg font-semibold mb-4">
                                    {editingDoctor ? 'Edit Doctor' : 'New Doctor'}
                                </h3>
                                <DoctorForm
                                    doctor={editingDoctor}
                                    clinics={clinics}
                                    onSubmit={handleDoctorSubmit}
                                    onCancel={() => {
                                        setShowDoctorForm(false);
                                        setEditingDoctor(null);
                                    }}
                                    isLoading={formLoading}
                                />
                            </div>
                        )}

                        <div className="bg-white shadow rounded-lg overflow-hidden">
                            {doctors.length === 0 ? (
                                <div className="p-12 text-center text-gray-500">
                                    No doctors found. Create one to get started.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Name
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Specialization
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Email
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Phone
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {doctors.map((doctor) => (
                                                <tr key={doctor.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {doctor.name}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-500">
                                                        {doctor.specialization}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {doctor.email}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {doctor.phone}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span
                                                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${doctor.is_active
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-red-100 text-red-800'
                                                                }`}
                                                        >
                                                            {doctor.is_active ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditingDoctor(doctor);
                                                                setShowDoctorForm(true);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-900"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteDoctor(doctor.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Assignments Tab */}
                {activeTab === 'assignments' && (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold">Doctor-Clinic Assignments</h2>
                            <Button
                                onClick={() => {
                                    setEditingAssignment(null);
                                    setShowAssignmentForm(true);
                                }}
                            >
                                Assign Doctor to Clinic
                            </Button>
                        </div>

                        {showAssignmentForm && (
                            <div className="bg-white p-6 rounded-lg shadow mb-6">
                                <h3 className="text-lg font-semibold mb-4">
                                    {editingAssignment ? 'Edit Assignment' : 'New Assignment'}
                                </h3>
                                <DoctorClinicAssignmentForm
                                    assignment={editingAssignment}
                                    doctors={doctors}
                                    clinics={clinics}
                                    onSubmit={handleAssignmentSubmit}
                                    onCancel={() => {
                                        setShowAssignmentForm(false);
                                        setEditingAssignment(null);
                                    }}
                                    isLoading={formLoading}
                                />
                            </div>
                        )}

                        <div className="bg-white shadow rounded-lg overflow-hidden">
                            {assignments.length === 0 ? (
                                <div className="p-12 text-center text-gray-500">
                                    No assignments found. Create one to get started.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Doctor
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Clinic
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Primary
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Fee
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Availability
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {assignments.map((assignment) => (
                                                <tr key={assignment.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {assignment.doctor?.name || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-500">
                                                        {assignment.clinic?.name || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {assignment.is_primary ? (
                                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                                Primary
                                                            </span>
                                                        ) : (
                                                            <span className="text-sm text-gray-500">-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {assignment.consultation_fee
                                                            ? `$${assignment.consultation_fee.toFixed(2)}`
                                                            : '-'}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-500">
                                                        <div>
                                                            <div>
                                                                {assignment.available_days?.length
                                                                    ? assignment.available_days.join(', ')
                                                                    : '-'}
                                                            </div>
                                                            {assignment.start_time && assignment.end_time && (
                                                                <div className="text-xs text-gray-400">
                                                                    {assignment.start_time} - {assignment.end_time}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditingAssignment(assignment);
                                                                setShowAssignmentForm(true);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-900"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteAssignment(assignment.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

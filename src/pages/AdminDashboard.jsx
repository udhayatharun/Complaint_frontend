import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useComplaints } from '../context/ComplaintContext';
import { Shield, FileText, Search, LogOut, CheckCircle, Clock, AlertCircle, MessageSquare, Bell } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function AdminDashboard() {
    const { currentUser, logout } = useAuth();
    const { complaints = [], loading, updateComplaint } = useComplaints();
    const { addNotification } = useNotifications();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    
    // Notification State
    const [notifTitle, setNotifTitle] = useState('');
    const [notifDesc, setNotifDesc] = useState('');
    const [notifType, setNotifType] = useState('info');
    const [isBroadcasting, setIsBroadcasting] = useState(false);

    // Modal State
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [editStatus, setEditStatus] = useState('');
    const [adminRemark, setAdminRemark] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (err) {
            alert('Failed to log out');
        }
    };

    const handleBroadcast = async () => {
        if (!notifTitle.trim() || !notifDesc.trim()) return;
        setIsBroadcasting(true);
        try {
            await addNotification(notifTitle, notifDesc, notifType);
            setNotifTitle('');
            setNotifDesc('');
            alert('Notification broadcasted successfully!');
        } catch (error) {
            alert('Failed to broadcast');
        }
        setIsBroadcasting(false);
    };

    const openModal = (complaint) => {
        setSelectedComplaint(complaint);
        setEditStatus(complaint.status || 'pending');
        setAdminRemark(complaint.adminRemark || '');
    };

    const handleUpdate = async () => {
        if (!selectedComplaint) return;
        setIsUpdating(true);
        try {
            await updateComplaint(selectedComplaint.id, {
                status: editStatus,
                adminRemark: adminRemark
            });
            setSelectedComplaint(null);
        } catch (error) {
            alert('Failed to update complaint');
        }
        setIsUpdating(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'pending': return 'Pending';
            case 'in-progress': return 'In Progress';
            case 'resolved': return 'Resolved';
            default: return status;
        }
    };

    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'pending').length,
        inProgress: complaints.filter(c => c.status === 'in-progress').length,
        resolved: complaints.filter(c => c.status === 'resolved').length
    };

    const filteredComplaints = complaints.filter(c => {
        const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              c.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading Admin Data...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-slate-900 shadow-sm sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center shadow-inner">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white">Admin Control Panel</h1>
                                <p className="text-xs text-slate-400 hidden sm:block">System-wide Complaint Management</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-medium text-white">{currentUser?.displayName || 'Administrator'}</p>
                                <p className="text-xs text-slate-400">Admin Account</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Total System Complaints</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                        </div>
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center"><FileText className="w-5 h-5 text-purple-600"/></div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Pending Review</p>
                            <p className="text-2xl font-bold text-red-600">{stats.pending}</p>
                        </div>
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center"><AlertCircle className="w-5 h-5 text-red-600"/></div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">In Progress</p>
                            <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
                        </div>
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center"><Clock className="w-5 h-5 text-blue-600"/></div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Resolved</p>
                            <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
                        </div>
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600"/></div>
                    </div>
                </div>

                {/* Broadcast Tool */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Bell className="w-5 h-5 mr-2 text-blue-600" />
                        Broadcast System Notification
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-3">
                            <input
                                type="text"
                                placeholder="Notification Title"
                                value={notifTitle}
                                onChange={(e) => setNotifTitle(e.target.value)}
                                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>
                        <div className="md:col-span-5">
                            <input
                                type="text"
                                placeholder="Short Description..."
                                value={notifDesc}
                                onChange={(e) => setNotifDesc(e.target.value)}
                                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <select
                                value={notifType}
                                onChange={(e) => setNotifType(e.target.value)}
                                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white"
                            >
                                <option value="info">Info</option>
                                <option value="alert">Alert (Red)</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <button
                                onClick={handleBroadcast}
                                disabled={isBroadcasting || !notifTitle || !notifDesc}
                                className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:opacity-50"
                            >
                                {isBroadcasting ? 'Sending...' : 'Broadcast'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Complaint Management Tools */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-xl">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search globally by title or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-slate-500 focus:border-slate-500 sm:text-sm"
                        />
                    </div>
                    
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-slate-500 focus:border-slate-500 outline-none w-full md:w-auto bg-white"
                    >
                        <option value="All">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                    </select>
                </div>

                {/* Complaints Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Complaint Details</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date Raised</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredComplaints.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No complaints matching criteria</td>
                                    </tr>
                                ) : filteredComplaints.map((complaint) => (
                                    <tr key={complaint.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900">{complaint.title}</div>
                                            <div className="text-sm text-gray-500 truncate max-w-xs">{complaint.description}</div>
                                            <div className="mt-1 flex items-center text-xs text-gray-400">
                                                <span className="font-medium mr-1">Category:</span> {complaint.category} | 
                                                <span className="font-medium mx-1">User ID:</span> {complaint.userId.substring(0,8)}...
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {complaint.createdAt ? new Date(typeof complaint.createdAt.toDate === 'function' ? complaint.createdAt.toDate() : complaint.createdAt).toLocaleDateString() : 'Just now'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(complaint.status)}`}>
                                                {getStatusLabel(complaint.status)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button 
                                                onClick={() => openModal(complaint)}
                                                className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition-colors"
                                            >
                                                Manage
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Resolution Modal */}
                {selectedComplaint && (
                    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                            {/* Background overlay */}
                            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setSelectedComplaint(null)}></div>

                            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                            {/* Modal panel */}
                            <div className="relative z-10 inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <div className="sm:flex sm:items-start">
                                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                            <h3 className="text-lg leading-6 font-bold text-gray-900" id="modal-title">
                                                Manage Complaint
                                            </h3>
                                            <div className="mt-4 border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                                                <h4 className="font-semibold text-gray-800">{selectedComplaint.title}</h4>
                                                <p className="text-sm text-gray-600 mt-2">{selectedComplaint.description}</p>
                                                <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-500">
                                                    <span className="bg-white border border-gray-200 px-2 py-1 rounded">Category: {selectedComplaint.category}</span>
                                                    <span className="bg-white border border-gray-200 px-2 py-1 rounded">User ID: {selectedComplaint.userId}</span>
                                                </div>
                                            </div>

                                            <div className="mt-6 space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Update Status</label>
                                                    <select
                                                        value={editStatus}
                                                        onChange={(e) => setEditStatus(e.target.value)}
                                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="in-progress">In Progress</option>
                                                        <option value="resolved">Resolved</option>
                                                    </select>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                                        <MessageSquare className="w-4 h-4 mr-1 text-gray-400" />
                                                        Admin Remark / Resolution Note
                                                    </label>
                                                    <textarea
                                                        rows="3"
                                                        value={adminRemark}
                                                        onChange={(e) => setAdminRemark(e.target.value)}
                                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
                                                        placeholder="Add an official remark to communicate with the user regarding this complaint..."
                                                    ></textarea>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                    <button 
                                        type="button" 
                                        disabled={isUpdating}
                                        onClick={handleUpdate}
                                        className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                                    >
                                        {isUpdating ? 'Saving...' : 'Save Update'}
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setSelectedComplaint(null)}
                                        className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

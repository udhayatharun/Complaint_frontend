import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useComplaints } from '../context/ComplaintContext';
import { Bell, FileText, Clock, CheckCircle, AlertCircle, Plus, LogOut, Search, Activity, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

export default function UserDashboard() {
    const { currentUser, logout } = useAuth();
    const { complaints = [], loading, addComplaint } = useComplaints();
    const { notifications, loading: notifLoading } = useNotifications();
    const [isAdding, setIsAdding] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newCategory, setNewCategory] = useState('General');

    const handleLogout = async () => {
        try {
            await logout();
        } catch (err) {
            alert('Failed to log out');
        }
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        try {
            await addComplaint(newTitle, newDesc, newCategory);
            setIsAdding(false);
            setNewTitle('');
            setNewDesc('');
        } catch (err) {
            alert('Error adding complaint');
        }
    };

    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'pending').length,
        inProgress: complaints.filter(c => c.status === 'in-progress').length,
        resolved: complaints.filter(c => c.status === 'resolved').length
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

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading Data...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                                <FileText className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-gray-900">Complaint Tracking Portal</h1>
                                <p className="text-xs text-gray-500 hidden sm:block">Digital Complaint Management System</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-medium text-gray-900">{currentUser?.displayName || currentUser?.email}</p>
                                <p className="text-xs text-gray-500">User Dashboard</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center space-x-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-colors duration-200"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Section */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Welcome back, {currentUser?.displayName || 'User'}!</h2>
                    <p className="text-gray-600 mt-1">Here's an overview of your complaints and latest updates.</p>
                </div>

                {/* Complaint Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <FileText className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium mb-1">Total Complaints</h3>
                        <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <AlertCircle className="w-6 h-6 text-yellow-600" />
                            </div>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium mb-1">Pending</h3>
                        <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Clock className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium mb-1">In Progress</h3>
                        <p className="text-3xl font-bold text-gray-900">{stats.inProgress}</p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium mb-1">Resolved</h3>
                        <p className="text-3xl font-bold text-gray-900">{stats.resolved}</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <button 
                            onClick={() => setIsAdding(!isAdding)}
                            className="flex items-center justify-center space-x-2 px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 font-medium shadow-sm"
                        >
                            <Plus className="w-5 h-5" />
                            <span>{isAdding ? 'Cancel Action' : 'Raise New Complaint'}</span>
                        </button>
                        <Link 
                            to="/complaints" 
                            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg transition-colors duration-200 font-medium shadow-sm"
                        >
                            <Search className="w-5 h-5 text-blue-600" />
                            <span>View All Complaints</span>
                        </Link>
                        <Link 
                            to="/complaints" 
                            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg transition-colors duration-200 font-medium shadow-sm"
                        >
                            <Activity className="w-5 h-5 text-green-600" />
                            <span>Track Complaint Status</span>
                        </Link>
                    </div>
                </div>

                {/* Add Complaint Form */}
                {isAdding && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8 transition-all">
                         <h3 className="text-lg font-semibold text-gray-900 mb-4">Submit New Complaint</h3>
                         <form onSubmit={handleAddSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} type="text" className="w-full border border-gray-300 rounded-lg px-4 py-2" placeholder="Brief summary of the issue" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea required value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows="3" className="w-full border border-gray-300 rounded-lg px-4 py-2" placeholder="Details about the complaint..." />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white">
                                    <option>General</option>
                                    <option>Infrastructure</option>
                                    <option>Sanitation</option>
                                    <option>Water Supply</option>
                                </select>
                            </div>
                            <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
                                Submit Complaint
                            </button>
                         </form>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Complaints (Tracking View)</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-200">
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Title</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Category</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date Raised</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {complaints.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="py-4 text-center text-gray-500">No complaints found. Raise one above.</td>
                                            </tr>
                                        ) : complaints.map((complaint) => (
                                            <tr key={complaint.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                                                <td className="py-4 px-4">
                                                    <div className="text-sm font-medium text-gray-900">{complaint.title}</div>
                                                    {complaint.adminRemark && (
                                                        <div className="text-xs text-blue-600 mt-1 font-medium truncate max-w-xs">
                                                            Response: {complaint.adminRemark}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 text-sm text-gray-700">{complaint.category}</td>
                                                <td className="py-4 px-4 text-sm text-gray-600">
                                                    {complaint.createdAt ? new Date(typeof complaint.createdAt.toDate === 'function' ? complaint.createdAt.toDate() : complaint.createdAt).toLocaleDateString() : 'Just now'}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(complaint.status)}`}>
                                                        {getStatusLabel(complaint.status)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center space-x-2 mb-4">
                                <Bell className="w-5 h-5 text-blue-600" />
                                <h3 className="text-lg font-semibold text-gray-900">Notifications & Updates</h3>
                            </div>
                            <div className="space-y-4">
                                {notifLoading ? (
                                    <p className="text-sm text-gray-500 text-center py-4">Loading notifications...</p>
                                ) : notifications.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">You're all caught up! No recent notifications.</p>
                                ) : notifications.map((announcement) => (
                                    <div key={announcement.id} className={`border-l-4 p-4 rounded-r-lg ${announcement.type === 'alert' ? 'border-red-500 bg-red-50' : 'border-blue-500 bg-blue-50'}`}>
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-semibold text-gray-900 text-sm">{announcement.title}</h4>
                                            {announcement.type === 'alert' && <span className="flex h-2 w-2 relative mt-1"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span></span>}
                                        </div>
                                        <p className="text-gray-700 text-xs mb-2">{announcement.description}</p>
                                        <p className="text-gray-500 text-xs">
                                            {announcement.createdAt ? new Date(typeof announcement.createdAt === 'number' ? announcement.createdAt : announcement.createdAt.toDate?.() || Date.now()).toLocaleDateString() : 'Just now'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                            <button className="w-full mt-4 flex items-center justify-center space-x-1 text-sm text-blue-600 font-medium hover:text-blue-800 transition-colors">
                                <span>View all notifications</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
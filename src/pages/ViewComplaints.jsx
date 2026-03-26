import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useComplaints } from '../context/ComplaintContext';
import { FileText, Search, ArrowLeft, Filter, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ViewComplaints() {
    const { currentUser } = useAuth();
    const { complaints = [], loading } = useComplaints();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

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

    const filteredComplaints = complaints.filter(c => {
        const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              c.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading Data...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-4">
                            <Link to="/" className="text-gray-500 hover:text-blue-600 transition-colors">
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <FileText className="w-4 h-4 text-white" />
                            </div>
                            <h1 className="text-xl font-bold text-gray-900">My Complaints</h1>
                        </div>
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-medium text-gray-900">{currentUser?.displayName || currentUser?.email}</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Controls Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-lg">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by title or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                    </div>
                    
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <Filter className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">Filter by Status:</span>
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="All">All Complaints</option>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                        </select>
                    </div>
                </div>

                {/* Complaints List */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    {filteredComplaints.length === 0 ? (
                        <div className="p-10 text-center text-gray-500">
                            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-lg font-medium text-gray-900">No complaints found</p>
                            <p className="mt-1">Try adjusting your search or filter criteria.</p>
                            <Link to="/" className="mt-4 inline-block text-blue-600 hover:text-blue-800 font-medium">Return to Dashboard to raise one</Link>
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-200">
                            {filteredComplaints.map((complaint) => (
                                <li key={complaint.id} className="p-6 hover:bg-gray-50 transition-colors duration-150">
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-2">
                                                <h3 className="text-lg font-semibold text-gray-900">{complaint.title}</h3>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(complaint.status)}`}>
                                                    {getStatusLabel(complaint.status)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-3">{complaint.description}</p>
                                            
                                            {complaint.adminRemark && (
                                                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                                    <p className="text-xs font-bold text-blue-800 mb-1 uppercase tracking-wider">Official Admin Response:</p>
                                                    <p className="text-sm text-blue-900">{complaint.adminRemark}</p>
                                                </div>
                                            )}

                                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                                                <span className="flex items-center">
                                                    <span className="font-medium mr-1 text-gray-700">Category:</span> {complaint.category}
                                                </span>
                                                <span className="flex items-center">
                                                    <Calendar className="w-3 h-3 mr-1" />
                                                    {complaint.createdAt ? new Date(typeof complaint.createdAt.toDate === 'function' ? complaint.createdAt.toDate() : complaint.createdAt).toLocaleDateString() : 'Just now'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </main>
        </div>
    );
}

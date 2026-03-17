import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiCall, getQuotations, getCustomers, getLeads, approveQuotation } from '../api/apiService';
import { FileText, Download, Calendar as CalendarIcon, List, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import Calendar from '../components/common/Calendar';
import CalendarWidget from '../components/common/CalendarWidget';
import Modal from '../components/common/Modal';

export default function QuotationsPage() {
    const { user, isAdmin } = useAuth();

    const [quotations, setQuotations] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);

    const [dateFilter, setDateFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'list'
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [qRes, cRes, lRes] = await Promise.all([
                getQuotations(),
                getCustomers(),
                getLeads(isAdmin ? {} : { assignedUser: user?.UserID })
            ]);

            // If staff, only show quotes linked to their leads
            if (!isAdmin) {
                const staffLeadIds = lRes.map(l => l.LeadID);
                setQuotations(qRes.filter(q => staffLeadIds.includes(q.LeadID)));
            } else {
                setQuotations(qRes);
            }
            setCustomers(cRes);
            setLeads(lRes);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (qId) => {
        try {
            await approveQuotation(qId);
            setQuotations(quo => quo.map(q => q.QuotationID === qId ? { ...q, "ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)": "Approved" } : q));
            if (selectedQuotation?.QuotationID === qId) {
                setSelectedQuotation(prev => ({...prev, "ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)": "Approved"}));
            }
        } catch (e) {
            alert("Failed to approve");
        }
    };

    const filtered = quotations.filter(q => {
        const sMatch = statusFilter === 'All' || q['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'] === statusFilter;
        let dMatch = true;
        if (dateFilter !== 'All') {
            const qDate = new Date(q.QuotationDate);
            const today = new Date();
            if (dateFilter === 'This Month') {
                dMatch = qDate.getMonth() === today.getMonth() && qDate.getFullYear() === today.getFullYear();
            } else if (dateFilter === 'Last Month') {
                const lastMonth = new Date(today); lastMonth.setMonth(lastMonth.getMonth() - 1);
                dMatch = qDate.getMonth() === lastMonth.getMonth() && qDate.getFullYear() === lastMonth.getFullYear();
            }
        }
        return sMatch && dMatch;
    });

    // Convert quotations to calendar events
    const convertQuotationsToEvents = () => {
        return filtered
            .map(q => ({
                id: q.QuotationID,
                title: `Quote: ${customers.find(x => x.CustomerID === q.CustomerID)?.CustomerName || 'Unknown'} - ₹${q.QuotedPrice}`,
                start: new Date(q.QuotationDate),
                end: new Date(new Date(q.QuotationDate).getTime() + 60 * 60 * 1000), // 1 hour duration
                type: q['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'] === 'PendingApproval' ? 'reminder' : 'meeting',
                resource: {
                    quotationID: q.QuotationID,
                    status: q['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'],
                },
                _original: q,
            }));
    };

    const handleEventSelect = (event) => {
        if (event._original) {
            setSelectedQuotation(event._original);
            setShowDetailModal(true);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading quotations...</div>;

    const statusBadgeClass = (status) => {
        return `px-2.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wide
            ${status === 'PendingApproval' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
            status === 'Approved' ? 'bg-green-100 text-green-800 border-green-200' :
            status === 'Rejected' ? 'bg-red-100 text-red-800 border-red-200' :
            'bg-gray-100 text-gray-600 border-gray-200'}`;
    };

    return (
        <div className="space-y-6">
            {/* Loading indicator */}
            {loading && <div className="flex items-center justify-center gap-2 text-gray-600 bg-blue-50 p-4 rounded-lg">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span className="ml-2 text-primary font-bold text-sm">Refreshing...</span>
            </div>}

            {/* Header with View Toggle */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><FileText className="text-primary" /> Quotations</h2>
                <div className="z-10 flex gap-2">
                    <button
                        onClick={() => setViewMode('calendar')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                            viewMode === 'calendar' 
                                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <CalendarIcon size={18} /> Calendar View
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                            viewMode === 'list' 
                                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <List size={18} /> List View
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-wrap gap-4">
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 border border-gray-300 bg-white rounded-md text-sm font-bold focus:ring-primary focus:border-primary">
                    <option value="All">All Statuses</option>
                    <option value="PendingApproval">Pending Approval</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="NotRequired">Not Required</option>
                </select>
                <select value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="px-3 py-2 border border-gray-300 bg-white rounded-md text-sm font-bold focus:ring-primary focus:border-primary">
                    <option value="All">All Time</option>
                    <option value="This Month">This Month</option>
                    <option value="Last Month">Last Month</option>
                </select>
            </div>

            {/* Calendar View */}
            {viewMode === 'calendar' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Calendar */}
                        <div className="lg:col-span-2">
                            <Calendar
                                events={convertQuotationsToEvents()}
                                onEventSelect={handleEventSelect}
                                editable={false}
                            />
                        </div>

                        {/* Sidebar Widget */}
                        <div>
                            <CalendarWidget
                                events={convertQuotationsToEvents()}
                                onEventClick={handleEventSelect}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden text-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Quotation ID</th>
                                    <th className="px-6 py-4 font-semibold">Customer</th>
                                    <th className="px-6 py-4 font-semibold">Value</th>
                                    <th className="px-6 py-4 font-semibold">Date</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filtered.map(q => {
                                    const c = customers.find(x => x.CustomerID === q.CustomerID);
                                    const status = q['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'];

                                    return (
                                        <tr key={q.QuotationID} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => { setSelectedQuotation(q); setShowDetailModal(true); }}>
                                            <td className="px-6 py-4 font-mono text-xs text-gray-500">{q.QuotationID}</td>
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-gray-900">{c?.CustomerName || 'Unknown'}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-black text-gray-900">₹{q.QuotedPrice}</p>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 font-medium">{new Date(q.QuotationDate).toLocaleDateString()}</td>
                                            <td className="px-6 py-4">
                                                <span className={statusBadgeClass(status)}>
                                                    {status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {isAdmin && status === 'PendingApproval' && (
                                                        <button onClick={(e) => { e.stopPropagation(); handleApprove(q.QuotationID); }} className="bg-green-50 hover:bg-green-100 text-green-700 font-bold px-3 py-1.5 rounded text-xs border border-green-200 transition-colors">Approve</button>
                                                    )}
                                                    {q.DriveFileURL && (
                                                        <a href={q.DriveFileURL} target="_blank" rel="noreferrer" className="p-2 text-gray-400 hover:text-primary hover:bg-blue-50 rounded" title="Download PDF"><Download size={16} /></a>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                                {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-500">No quotations found matching filters.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            <Modal 
                isOpen={showDetailModal} 
                onClose={() => setShowDetailModal(false)}
                title={`Quotation Details`}
            >
                {selectedQuotation && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Quotation ID</label>
                                <p className="font-mono text-lg font-semibold mt-1">{selectedQuotation.QuotationID}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Date</label>
                                <p className="text-lg font-semibold mt-1">{new Date(selectedQuotation.QuotationDate).toLocaleDateString()}</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Customer</label>
                            <p className="text-lg font-semibold mt-1">{customers.find(x => x.CustomerID === selectedQuotation.CustomerID)?.CustomerName || 'Unknown'}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Quoted Price</label>
                                <p className="text-xl font-black text-gray-900 mt-1">₹{selectedQuotation.QuotedPrice}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Price Per Unit</label>
                                <p className="text-lg font-semibold mt-1">₹{selectedQuotation.QuotedPricePerUnit} / {selectedQuotation.Unit}</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Approval Status</label>
                            <p className="mt-2">
                                <span className={statusBadgeClass(selectedQuotation['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'])}>
                                    {selectedQuotation['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)']}
                                </span>
                            </p>
                        </div>

                        <div className="flex gap-3 pt-4">
                            {isAdmin && selectedQuotation['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'] === 'PendingApproval' && (
                                <>
                                    <button onClick={() => { handleApprove(selectedQuotation.QuotationID); setShowDetailModal(false); }} className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:shadow-lg transition font-medium">
                                        ✓ Approve
                                    </button>
                                    <button className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium">
                                        ✗ Reject
                                    </button>
                                </>
                            )}
                            {selectedQuotation.DriveFileURL && (
                                <a href={selectedQuotation.DriveFileURL} target="_blank" rel="noreferrer" className="flex-1 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition font-medium border border-blue-200 text-center">
                                    📥 Download PDF
                                </a>
                            )}
                            <button onClick={() => setShowDetailModal(false)} className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium">
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
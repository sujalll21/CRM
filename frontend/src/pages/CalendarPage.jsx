import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiCall, getQuotations, getCustomers, getLeads } from '../api/apiService';
import { Calendar as CalendarIcon, Download, Plus, GripHorizontal, CheckCircle, Clock, AlertCircle, Phone } from 'lucide-react';
import { DndContext, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import Calendar from '../components/common/Calendar';
import CalendarWidget from '../components/common/CalendarWidget';
import Modal from '../components/common/Modal';

// Draggable Card Component
const DraggableQuotationCard = ({ quotation, customer, onSelect }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: quotation.QuotationID });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PendingApproval': return 'text-yellow-600';
      case 'Approved': return 'text-green-600';
      case 'Rejected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500 cursor-grab active:cursor-grabbing hover:shadow-lg transition"
      onClick={() => onSelect(quotation)}
    >
      <div className="flex items-start gap-3">
        <div {...attributes} {...listeners} className="text-gray-400 mt-1">
          <GripHorizontal size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-900 truncate text-sm">{customer?.CustomerName || 'Unknown'}</p>
          <p className="text-xs font-mono text-gray-500 mt-1">{quotation.QuotationID}</p>
          <div className="flex items-center justify-between mt-2">
            <p className="font-black text-gray-900">₹{quotation.QuotedPrice}</p>
            <span className={`text-xs font-bold ${getStatusColor(quotation['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'])}`}>
              {quotation['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)']}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">{new Date(quotation.QuotationDate).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
};

// Kanban Column Component
const KanbanColumn = ({ title, icon: Icon, quotations, customers, onSelect, columnId, onDragOver }) => {
  return (
    <div className="bg-gray-50 rounded-lg p-4 min-h-96 flex flex-col gap-4">
      <div className="flex items-center gap-2 pb-3 border-b-2 border-gray-200">
        <Icon size={20} className="text-blue-600" />
        <h3 className="font-bold text-gray-800">{title}</h3>
        <span className="ml-auto bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
          {quotations.length}
        </span>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto">
        <SortableContext
          items={quotations.map(q => q.QuotationID)}
          strategy={verticalListSortingStrategy}
        >
          {quotations.map(quotation => (
            <DraggableQuotationCard
              key={quotation.QuotationID}
              quotation={quotation}
              customer={customers.find(c => c.CustomerID === quotation.CustomerID)}
              onSelect={onSelect}
            />
          ))}
        </SortableContext>
        {quotations.length === 0 && (
          <div className="flex items-center justify-center h-32 text-gray-400">
            <p className="text-sm">No items</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default function CalendarPage() {
  const { user, isAdmin } = useAuth();

  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const [dateFilter, setDateFilter] = useState('All');
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Kanban board columns
  const [kanbanData, setKanbanData] = useState({
    assign: [],
    'in-progress': [],
    completed: [],
    'follow-up': [],
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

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

      if (!isAdmin) {
        const staffLeadIds = lRes.map(l => l.LeadID);
        setQuotations(qRes.filter(q => staffLeadIds.includes(q.LeadID)));
      } else {
        setQuotations(qRes);
      }

      // Organize quotations into kanban columns based on status
      const organized = {
        assign: qRes.filter(q => !q.workflowStatus || q.workflowStatus === 'assign'),
        'in-progress': qRes.filter(q => q.workflowStatus === 'in-progress'),
        completed: qRes.filter(q => q.workflowStatus === 'completed'),
        'follow-up': qRes.filter(q => q.workflowStatus === 'follow-up'),
      };

      setKanbanData(organized);
      setCustomers(cRes);
      setLeads(lRes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find which column the active item is in
    let sourceColumn = null;
    let sourceIndex = -1;

    Object.entries(kanbanData).forEach(([column, items]) => {
      const index = items.findIndex(q => q.QuotationID === activeId);
      if (index !== -1) {
        sourceColumn = column;
        sourceIndex = index;
      }
    });

    if (!sourceColumn) return;

    // Find target column
    let targetColumn = null;

    Object.entries(kanbanData).forEach(([column, items]) => {
      const index = items.findIndex(q => q.QuotationID === overId);
      if (index !== -1) {
        targetColumn = column;
      }
    });

    // If dropped on a column header or empty space, find the column by proximity
    if (!targetColumn) {
      targetColumn = sourceColumn; // Keep in same column if no valid target
    }

    if (sourceColumn === targetColumn && sourceColumn === sourceColumn) {
      // Reorder within same column
      const updatedColumn = arrayMove(
        kanbanData[sourceColumn],
        sourceIndex,
        kanbanData[sourceColumn].findIndex(q => q.QuotationID === overId)
      );

      setKanbanData({
        ...kanbanData,
        [sourceColumn]: updatedColumn,
      });
    } else {
      // Move to different column
      const sourceItems = [...kanbanData[sourceColumn]];
      const targetItems = [...kanbanData[targetColumn]];

      const [movedItem] = sourceItems.splice(sourceIndex, 1);
      movedItem.workflowStatus = targetColumn === 'in-progress' ? 'in-progress' : 
                                   targetColumn === 'completed' ? 'completed' : 
                                   targetColumn === 'follow-up' ? 'follow-up' : 'assign';

      targetItems.push(movedItem);

      setKanbanData({
        ...kanbanData,
        [sourceColumn]: sourceItems,
        [targetColumn]: targetItems,
      });

      // Update backend
      apiCall('updateQuotationWorkflow', { quotationID: movedItem.QuotationID, status: movedItem.workflowStatus }).catch(e => console.error(e));
    }
  };

  const filtered = quotations.filter(q => {
    let dMatch = true;
    if (dateFilter !== 'All') {
      const qDate = new Date(q.QuotationDate);
      const today = new Date();
      if (dateFilter === 'This Month') {
        dMatch = qDate.getMonth() === today.getMonth() && qDate.getFullYear() === today.getFullYear();
      } else if (dateFilter === 'Last Month') {
        const lastMonth = new Date(today);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        dMatch = qDate.getMonth() === lastMonth.getMonth() && qDate.getFullYear() === lastMonth.getFullYear();
      }
    }
    return dMatch;
  });

  // Convert quotations to calendar events
  const convertQuotationsToEvents = () => {
    return filtered.map(q => ({
      id: q.QuotationID,
      title: `Quote: ${customers.find(x => x.CustomerID === q.CustomerID)?.CustomerName || 'Unknown'} - ₹${q.QuotedPrice}`,
      start: new Date(q.QuotationDate),
      end: new Date(new Date(q.QuotationDate).getTime() + 60 * 60 * 1000),
      type: q['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'] === 'PendingApproval' ? 'reminder' : 'meeting',
      resource: {
        quotationID: q.QuotationID,
        status: q['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)'],
      },
      _original: q,
    }));
  };

  if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading calendar...</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <CalendarIcon className="text-purple-600" size={24} /> Calendar
        </h2>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-wrap gap-4">
        <select value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="px-3 py-2 border border-gray-300 bg-white rounded-md text-sm font-bold focus:ring-primary focus:border-primary">
          <option value="All">All Time</option>
          <option value="This Month">This Month</option>
          <option value="Last Month">Last Month</option>
        </select>
      </div>

      {/* Calendar and Sidebar */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Calendar */}
          <div className="lg:col-span-2">
            <Calendar
              events={convertQuotationsToEvents()}
              onEventSelect={(event) => {
                if (event._original) {
                  setSelectedQuotation(event._original);
                  setShowDetailModal(true);
                }
              }}
              editable={false}
            />
          </div>

          {/* Sidebar Widget */}
          <div>
            <CalendarWidget
              events={convertQuotationsToEvents()}
              onEventClick={(event) => {
                if (event._original) {
                  setSelectedQuotation(event._original);
                  setShowDetailModal(true);
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Kanban Board - Drag and Drop Sections Below Calendar */}
      <div className="space-y-4 mt-12">
        <h3 className="text-2xl font-bold text-gray-900">Workflow Status - Drag Events Here</h3>
        <p className="text-gray-600">Click an event on the calendar, then drag it to the column below to update its status</p>
        
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KanbanColumn
              title="Assign"
              icon={AlertCircle}
              quotations={kanbanData.assign}
              customers={customers}
              onSelect={(q) => {
                setSelectedQuotation(q);
                setShowDetailModal(true);
              }}
              columnId="assign"
            />
            <KanbanColumn
              title="In-Progress"
              icon={Clock}
              quotations={kanbanData['in-progress']}
              customers={customers}
              onSelect={(q) => {
                setSelectedQuotation(q);
                setShowDetailModal(true);
              }}
              columnId="in-progress"
            />
            <KanbanColumn
              title="Completed"
              icon={CheckCircle}
              quotations={kanbanData.completed}
              customers={customers}
              onSelect={(q) => {
                setSelectedQuotation(q);
                setShowDetailModal(true);
              }}
              columnId="completed"
            />
            <KanbanColumn
              title="Follow Up"
              icon={Phone}
              quotations={kanbanData['follow-up']}
              customers={customers}
              onSelect={(q) => {
                setSelectedQuotation(q);
                setShowDetailModal(true);
              }}
              columnId="follow-up"
            />
          </div>
        </DndContext>
      </div>

      {/* Detail Modal - Only shown when explicitly opened */}
      {showDetailModal && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Quotation Details"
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
                <p className="mt-2 text-sm font-bold text-gray-700">{selectedQuotation['ApprovalStatus (NotRequired/PendingApproval/Approved/Rejected)']}</p>
              </div>

              <div className="flex gap-3 pt-4">
                {selectedQuotation.DriveFileURL && (
                  <a href={selectedQuotation.DriveFileURL} target="_blank" rel="noreferrer" className="flex-1 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition font-medium border border-blue-200 text-center">
                    Download PDF
                  </a>
                )}
                <button onClick={() => setShowDetailModal(false)} className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium">
                  Close
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

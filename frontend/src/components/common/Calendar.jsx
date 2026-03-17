import React, { useState, useCallback } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addHours, setHours } from 'date-fns';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import Modal from './Modal';
import InputField from './InputField';
import SelectField from './SelectField';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const Calendar = ({ 
  events = [], 
  onEventSelect, 
  onDateSelect, 
  onEventDrop,
  onEventResize,
  editable = true 
}) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [view, setView] = useState('month');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    startDate: new Date(),
    startTime: '09:00',
    endTime: '10:00',
    type: 'reminder',
  });

  const handleSelectSlot = useCallback((slotInfo) => {
    if (!editable) return;
    setNewEvent({
      ...newEvent,
      startDate: slotInfo.start,
      startTime: format(slotInfo.start, 'HH:mm'),
      endTime: format(addHours(slotInfo.start, 1), 'HH:mm'),
    });
    setShowCreateModal(true);
    onDateSelect?.(slotInfo.start);
  }, [newEvent, onDateSelect, editable]);

  const handleSelectEvent = useCallback((event) => {
    setSelectedEvent(event);
    setShowEventModal(true);
    onEventSelect?.(event);
  }, [onEventSelect]);

  const handleCreateEvent = () => {
    if (!newEvent.title.trim()) {
      alert('Please enter an event title');
      return;
    }

    const [startHour, startMin] = newEvent.startTime.split(':').map(Number);
    const [endHour, endMin] = newEvent.endTime.split(':').map(Number);

    const startDate = setHours(new Date(newEvent.startDate), startHour);
    startDate.setMinutes(startMin);

    const endDate = setHours(new Date(newEvent.startDate), endHour);
    endDate.setMinutes(endMin);

    const event = {
      id: Date.now(),
      title: newEvent.title,
      description: newEvent.description,
      start: startDate,
      end: endDate,
      type: newEvent.type,
      resource: {
        type: newEvent.type,
        description: newEvent.description,
      }
    };

    onEventSelect?.({ ...event, isNew: true });
    setShowCreateModal(false);
    setNewEvent({
      title: '',
      description: '',
      startDate: new Date(),
      startTime: '09:00',
      endTime: '10:00',
      type: 'reminder',
    });
  };

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3b82f6';
    let borderColor = '#2563eb';

    if (event.type === 'reminder') {
      backgroundColor = '#6366f1';
      borderColor = '#4f46e5';
    } else if (event.type === 'meeting') {
      backgroundColor = '#8b5cf6';
      borderColor = '#7c3aed';
    } else if (event.type === 'call') {
      backgroundColor = '#ec4899';
      borderColor = '#db2777';
    } else if (event.type === 'followup') {
      backgroundColor = '#f59e0b';
      borderColor = '#d97706';
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 0.95,
        color: 'white',
        border: `2px solid ${borderColor}`,
        display: 'block',
        fontSize: '0.875rem',
        fontWeight: '500',
        padding: '4px 8px',
      }
    };
  };

  // Format events for react-big-calendar
  const formattedEvents = events.map(event => ({
    ...event,
    start: event.start instanceof Date ? event.start : new Date(event.start),
    end: event.end instanceof Date ? event.end : new Date(event.end),
  }));

  const customToolbar = (toolbar) => {
    return (
      <div className="rbc-toolbar custom-toolbar">
        <button onClick={() => toolbar.onNavigate('TODAY')}>Today</button>
        <button onClick={() => toolbar.onNavigate('PREV')}>← Back</button>
        <span className="rbc-label">{toolbar.label}</span>
        <button onClick={() => toolbar.onNavigate('NEXT')}>Next →</button>

        <button 
          active={view === 'month'}
          onClick={() => toolbar.onView('month')}
          className={view === 'month' ? 'active' : ''}
        >
          Month
        </button>
        <button 
          active={view === 'week'}
          onClick={() => toolbar.onView('week')}
          className={view === 'week' ? 'active' : ''}
        >
          Week
        </button>
        <button 
          active={view === 'day'}
          onClick={() => toolbar.onView('day')}
          className={view === 'day' ? 'active' : ''}
        >
          Day
        </button>
        <button 
          active={view === 'agenda'}
          onClick={() => toolbar.onView('agenda')}
          className={view === 'agenda' ? 'active' : ''}
        >
          Agenda
        </button>
      </div>
    );
  };

  return (
    <>
      <style>{`
        .custom-toolbar {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
          align-items: center;
        }
        .custom-toolbar button {
          padding: 8px 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          font-size: 0.875rem;
          transition: all 0.3s ease;
        }
        .custom-toolbar button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        .custom-toolbar button.active {
          background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        .custom-toolbar .rbc-label {
          font-size: 1.1rem;
          font-weight: 600;
          color: #333;
          margin: 0 10px;
        }
        .rbc-calendar {
          font-family: inherit;
        }
        .rbc-header {
          padding: 12px 4px;
          font-weight: 600;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          color: #333;
          border-bottom: 2px solid #667eea;
        }
        .rbc-today {
          background-color: #f0f4ff;
        }
        .rbc-event {
          padding: 2px 4px;
          cursor: pointer;
        }
        .rbc-event-content {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .rbc-day-bg {
          cursor: pointer;
        }
        .rbc-day-bg:hover {
          background-color: #f9f5ff;
        }
        .rbc-off-range {
          background: #f5f5f5;
        }
        .rbc-toolbar {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          margin-bottom: 20px;
          font-size: 16px;
          width: 100%;
        }
      `}</style>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Calendar
          </h2>
        </div>

        <BigCalendar
          localizer={localizer}
          events={formattedEvents}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600, borderRadius: '8px', overflow: 'hidden' }}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          selectable={editable}
          popup
          view={view}
          onView={setView}
          eventPropGetter={eventStyleGetter}
          components={{
            toolbar: customToolbar,
          }}
          views={['month', 'week', 'day', 'agenda']}
        />
      </div>

      {/* Event Details Modal */}
      <Modal 
        isOpen={showEventModal} 
        onClose={() => setShowEventModal(false)}
        title={selectedEvent?.title || 'Event Details'}
      >
        {selectedEvent && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Title</label>
              <p className="text-lg font-semibold text-gray-900 mt-1">{selectedEvent.title}</p>
            </div>

            {selectedEvent.description && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <p className="text-gray-700 mt-1">{selectedEvent.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start</label>
                <p className="text-gray-700 mt-1">
                  {format(new Date(selectedEvent.start), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End</label>
                <p className="text-gray-700 mt-1">
                  {format(new Date(selectedEvent.end), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            </div>

            {selectedEvent.type && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <p className="text-gray-700 mt-1 capitalize">{selectedEvent.type}</p>
              </div>
            )}

            <div className="pt-4 border-t">
              <button
                onClick={() => setShowEventModal(false)}
                className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Event Modal */}
      <Modal 
        isOpen={showCreateModal} 
        onClose={() => setShowCreateModal(false)}
        title="Create New Event"
      >
        <div className="space-y-4">
          <InputField
            label="Event Title"
            value={newEvent.title}
            onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
            placeholder="Enter event title"
            required
          />

          <InputField
            label="Description"
            value={newEvent.description}
            onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
            placeholder="Enter event description"
            type="textarea"
            rows="3"
          />

          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Start Time"
              type="time"
              value={newEvent.startTime}
              onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
            />
            <InputField
              label="End Time"
              type="time"
              value={newEvent.endTime}
              onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
            />
          </div>

          <SelectField
            label="Event Type"
            value={newEvent.type}
            onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
            options={[
              { value: 'reminder', label: '🔔 Reminder' },
              { value: 'meeting', label: '👥 Meeting' },
              { value: 'call', label: '☎️ Call' },
              { value: 'followup', label: '↪️ Follow-up' },
            ]}
          />

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleCreateEvent}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium"
            >
              ✓ Create Event
            </button>
            <button
              onClick={() => setShowCreateModal(false)}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Calendar;

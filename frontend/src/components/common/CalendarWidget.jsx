import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths } from 'date-fns';

const CalendarWidget = ({ events = [], onDateSelect, onEventClick }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const firstDay = startOfMonth(currentMonth);
  const lastDay = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: firstDay, end: lastDay });

  // Get day of week for first day (0=Sunday, 1=Monday, etc.)
  const startingDayOfWeek = firstDay.getDay();
  const emptyDays = Array(startingDayOfWeek).fill(null);

  // Get upcoming events (next 7 days)
  const upcomingEvents = events
    .filter(event => {
      const eventDate = new Date(event.start);
      const today = new Date();
      return eventDate >= today && eventDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    })
    .sort((a, b) => new Date(a.start) - new Date(b.start))
    .slice(0, 5);

  const getEventsForDay = (day) => {
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return isSameDay(eventDate, day);
    });
  };

  const getEventTypeColor = (type) => {
    const colors = {
      reminder: 'bg-indigo-100 text-indigo-700',
      meeting: 'bg-purple-100 text-purple-700',
      call: 'bg-pink-100 text-pink-700',
      followup: 'bg-amber-100 text-amber-700',
    };
    return colors[type] || 'bg-blue-100 text-blue-700';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      {/* Mini Calendar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-1 hover:bg-gray-100 rounded transition"
            title="Previous month"
          >
            ←
          </button>
          <h3 className="text-sm font-semibold text-gray-800">
            {format(currentMonth, 'MMMM yyyy')}
          </h3>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-1 hover:bg-gray-100 rounded transition"
            title="Next month"
          >
            →
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-xs font-semibold text-gray-600 py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {emptyDays.map((_, idx) => (
            <div key={`empty-${idx}`} className="aspect-square"></div>
          ))}
          {daysInMonth.map(day => {
            const dayEvents = getEventsForDay(day);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isTodayDate = isToday(day);

            return (
              <button
                key={day.toString()}
                onClick={() => onDateSelect?.(day)}
                className={`
                  aspect-square text-xs rounded-md transition
                  flex flex-col items-center justify-center
                  ${isCurrentMonth ? 'text-gray-800' : 'text-gray-300'}
                  ${isTodayDate ? 'bg-gradient-to-br from-blue-400 to-purple-500 text-white font-bold' : 'hover:bg-gray-100'}
                  ${!isTodayDate && dayEvents.length > 0 ? 'bg-blue-50' : ''}
                  border ${isTodayDate ? 'border-blue-500' : 'border-transparent hover:border-gray-300'}
                `}
              >
                <span>{format(day, 'd')}</span>
                {dayEvents.length > 0 && (
                  <span className="text-xs mt-0.5 font-semibold">
                    {dayEvents.length === 1 ? '●' : '●●'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Events */}
      <div>
        <h4 className="text-sm font-semibold text-gray-800 mb-3 pb-2 border-b border-gray-200">
          Upcoming (7 days)
        </h4>

        {upcomingEvents.length > 0 ? (
          <div className="space-y-2">
            {upcomingEvents.map(event => (
              <button
                key={event.id}
                onClick={() => onEventClick?.(event)}
                className={`
                  w-full text-left px-2 py-2 rounded-md text-xs transition
                  ${getEventTypeColor(event.type)}
                  hover:shadow-md transform hover:scale-105
                `}
              >
                <div className="font-semibold truncate">{event.title}</div>
                <div className="text-xs opacity-75 mt-0.5">
                  {format(new Date(event.start), 'MMM dd HH:mm')}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-gray-500 text-center py-4">
            No events scheduled
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
        <div className="text-xs">
          <span className="text-gray-600">Today:</span>
          <span className="ml-2 font-semibold text-blue-600">
            {getEventsForDay(new Date()).length} events
          </span>
        </div>
        <div className="text-xs">
          <span className="text-gray-600">This Month:</span>
          <span className="ml-2 font-semibold text-purple-600">
            {events.filter(e => isSameMonth(new Date(e.start), currentMonth)).length} events
          </span>
        </div>
      </div>
    </div>
  );
};

export default CalendarWidget;

import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks } from 'date-fns';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon,
  PlusIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { formatTime, formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

interface Booking {
  id: string;
  start_time: string;
  end_time: string;
  aircraft_registration: string;
  student_name: string;
  instructor_name: string;
  purpose: string;
  status: string;
}

interface Aircraft {
  id: string;
  registration: string;
  aircraft_type: string;
  status: string;
}

export default function BookingCalendar() {
  const { profile } = useAuth();
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');

  useEffect(() => {
    loadData();
  }, [currentWeek]);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadBookings(), loadAircraft()]);
    setLoading(false);
  };

  const loadBookings = async () => {
    const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }); // Monday start
    const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 });

    const { data, error } = await supabase
      .from('active_bookings')
      .select('*')
      .gte('start_time', weekStart.toISOString())
      .lte('start_time', weekEnd.toISOString())
      .order('start_time');

    if (error) {
      console.error('Error loading bookings:', error);
      toast.error('Failed to load bookings');
    } else if (data) {
      setBookings(data.map(booking => ({
        id: booking.id,
        start_time: booking.start_time,
        end_time: booking.end_time,
        aircraft_registration: booking.registration,
        student_name: `${booking.student_first_name} ${booking.student_last_name}`,
        instructor_name: `${booking.instructor_first_name} ${booking.instructor_last_name}`,
        purpose: booking.purpose,
        status: booking.status
      })));
    }
  };

  const loadAircraft = async () => {
    const { data, error } = await supabase
      .from('aircraft')
      .select('id, registration, aircraft_type, status')
      .in('status', ['serviceable', 'maintenance'])
      .order('registration');

    if (error) {
      console.error('Error loading aircraft:', error);
    } else if (data) {
      setAircraft(data);
    }
  };

  const weekDays = eachDayOfInterval({
    start: startOfWeek(currentWeek, { weekStartsOn: 1 }),
    end: endOfWeek(currentWeek, { weekStartsOn: 1 })
  });

  const timeSlots = Array.from({ length: 12 }, (_, i) => i + 7); // 7 AM to 6 PM

  const getBookingForSlot = (aircraftId: string, date: Date, hour: number): Booking | null => {
    return bookings.find(booking => {
      const bookingStart = new Date(booking.start_time);
      const bookingEnd = new Date(booking.end_time);
      const slotStart = new Date(date);
      slotStart.setHours(hour, 0, 0, 0);
      const slotEnd = new Date(date);
      slotEnd.setHours(hour + 1, 0, 0, 0);

      const aircraftMatch = aircraft.find(a => a.id === aircraftId)?.registration === booking.aircraft_registration;
      
      return aircraftMatch && bookingStart < slotEnd && bookingEnd > slotStart;
    }) || null;
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeek(direction === 'next' ? addWeeks(currentWeek, 1) : subWeeks(currentWeek, 1));
  };

  const goToToday = () => {
    setCurrentWeek(new Date());
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-900">Booking Calendar</h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1 text-sm rounded-md ${
                  viewMode === 'week' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1 text-sm rounded-md ${
                  viewMode === 'day' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Day
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={goToToday}
              className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Today
            </button>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              <span className="text-lg font-medium text-gray-900 min-w-[200px] text-center">
                {format(startOfWeek(currentWeek, { weekStartsOn: 1 }), 'd MMM')} - {' '}
                {format(endOfWeek(currentWeek, { weekStartsOn: 1 }), 'd MMM yyyy')}
              </span>
              <button
                onClick={() => navigateWeek('next')}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <PlusIcon className="w-4 h-4 mr-2" />
              New Booking
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-6">
        <div className="overflow-x-auto">
          <div className="min-w-full">
            {/* Days header */}
            <div className="grid grid-cols-8 gap-px bg-gray-200 mb-1">
              <div className="bg-white p-2 text-center text-sm font-medium text-gray-500">
                Aircraft
              </div>
              {weekDays.map(day => (
                <div key={day.toISOString()} className="bg-white p-2 text-center">
                  <div className="text-sm font-medium text-gray-900">
                    {format(day, 'EEE')}
                  </div>
                  <div className="text-xs text-gray-500">
                    {format(day, 'd MMM')}
                  </div>
                </div>
              ))}
            </div>

            {/* Aircraft rows */}
            {aircraft.map(aircraftItem => (
              <div key={aircraftItem.id} className="grid grid-cols-8 gap-px bg-gray-200 mb-1">
                <div className="bg-white p-3 flex items-center">
                  <div>
                    <div className="font-medium text-gray-900">{aircraftItem.registration}</div>
                    <div className="text-xs text-gray-500">{aircraftItem.aircraft_type}</div>
                    <div className={`text-xs ${
                      aircraftItem.status === 'serviceable' ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      {aircraftItem.status}
                    </div>
                  </div>
                </div>
                
                {weekDays.map(day => {
                  const dayBookings = bookings.filter(booking => {
                    const bookingDate = format(new Date(booking.start_time), 'yyyy-MM-dd');
                    const dayDate = format(day, 'yyyy-MM-dd');
                    return bookingDate === dayDate && booking.aircraft_registration === aircraftItem.registration;
                  });

                  return (
                    <div key={`${aircraftItem.id}-${day.toISOString()}`} className="bg-white p-1 min-h-[80px] relative">
                      {dayBookings.map(booking => (
                        <div
                          key={booking.id}
                          className="mb-1 p-1 text-xs rounded bg-blue-100 border-l-2 border-blue-500 cursor-pointer hover:bg-blue-200"
                          title={`${booking.student_name} - ${booking.purpose}`}
                        >
                          <div className="font-medium truncate">
                            {formatTime(booking.start_time)}-{formatTime(booking.end_time)}
                          </div>
                          <div className="text-gray-600 truncate">
                            {booking.student_name}
                          </div>
                          <div className="text-gray-500 truncate">
                            {booking.purpose}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {aircraft.length === 0 && (
          <div className="text-center py-12">
            <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No aircraft available for booking</p>
          </div>
        )}
      </div>
    </div>
  );
}
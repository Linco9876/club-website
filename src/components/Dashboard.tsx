import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { 
  CalendarIcon, 
  AcademicCapIcon, 
  WrenchScrewdriverIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { formatDate, formatDateTime, formatCurrency, getDaysUntilExpiry, isExpired, isExpiringSoon } from '../lib/utils';

interface DashboardStats {
  upcomingBookings: number;
  totalStudents: number;
  activeAircraft: number;
  pendingDefects: number;
  totalHoursThisMonth: number;
  revenueThisMonth: number;
}

interface UpcomingBooking {
  id: string;
  start_time: string;
  end_time: string;
  aircraft_registration: string;
  student_name: string;
  instructor_name: string;
  purpose: string;
}

interface ExpiringItem {
  type: 'medical' | 'endorsement' | 'maintenance';
  description: string;
  expires_on: string;
  student_name?: string;
  aircraft_registration?: string;
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    upcomingBookings: 0,
    totalStudents: 0,
    activeAircraft: 0,
    pendingDefects: 0,
    totalHoursThisMonth: 0,
    revenueThisMonth: 0
  });
  const [upcomingBookings, setUpcomingBookings] = useState<UpcomingBooking[]>([]);
  const [expiringItems, setExpiringItems] = useState<ExpiringItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [profile]);

  const loadDashboardData = async () => {
    if (!profile) return;

    try {
      // Load stats based on user role
      await Promise.all([
        loadStats(),
        loadUpcomingBookings(),
        loadExpiringItems()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    // Get basic counts
    const { data: studentsCount } = await supabase
      .from('students')
      .select('id', { count: 'exact', head: true });

    const { data: aircraftCount } = await supabase
      .from('aircraft')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'serviceable');

    const { data: defectsCount } = await supabase
      .from('defects')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'open');

    const { data: bookingsCount } = await supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .gte('start_time', new Date().toISOString())
      .eq('status', 'confirmed');

    setStats({
      upcomingBookings: bookingsCount || 0,
      totalStudents: studentsCount || 0,
      activeAircraft: aircraftCount || 0,
      pendingDefects: defectsCount || 0,
      totalHoursThisMonth: 0, // Would calculate from lessons
      revenueThisMonth: 0 // Would calculate from invoices
    });
  };

  const loadUpcomingBookings = async () => {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const { data } = await supabase
      .from('active_bookings')
      .select('*')
      .gte('start_time', today.toISOString())
      .lte('start_time', nextWeek.toISOString())
      .order('start_time', { ascending: true })
      .limit(5);

    if (data) {
      setUpcomingBookings(data.map(booking => ({
        id: booking.id,
        start_time: booking.start_time,
        end_time: booking.end_time,
        aircraft_registration: booking.registration,
        student_name: `${booking.student_first_name} ${booking.student_last_name}`,
        instructor_name: `${booking.instructor_first_name} ${booking.instructor_last_name}`,
        purpose: booking.purpose
      })));
    }
  };

  const loadExpiringItems = async () => {
    const items: ExpiringItem[] = [];
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    // Get expiring medical certificates
    const { data: medicalExpiries } = await supabase
      .from('students')
      .select(`
        medical_expiry,
        profiles!students_user_id_fkey(first_name, last_name)
      `)
      .not('medical_expiry', 'is', null)
      .lte('medical_expiry', thirtyDaysFromNow.toISOString());

    if (medicalExpiries) {
      medicalExpiries.forEach(item => {
        if (item.medical_expiry && item.profiles) {
          items.push({
            type: 'medical',
            description: 'Medical Certificate',
            expires_on: item.medical_expiry,
            student_name: `${item.profiles.first_name} ${item.profiles.last_name}`
          });
        }
      });
    }

    // Get aircraft maintenance due
    const { data: maintenanceExpiries } = await supabase
      .from('aircraft')
      .select('registration, maintenance_due_date')
      .not('maintenance_due_date', 'is', null)
      .lte('maintenance_due_date', thirtyDaysFromNow.toISOString());

    if (maintenanceExpiries) {
      maintenanceExpiries.forEach(item => {
        if (item.maintenance_due_date) {
          items.push({
            type: 'maintenance',
            description: 'Maintenance Due',
            expires_on: item.maintenance_due_date,
            aircraft_registration: item.registration
          });
        }
      });
    }

    // Sort by expiry date
    items.sort((a, b) => new Date(a.expires_on).getTime() - new Date(b.expires_on).getTime());
    setExpiringItems(items.slice(0, 10)); // Show top 10
  };

  const getDashboardMessage = () => {
    if (!profile) return '';
    
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    
    return `${greeting}, ${profile.first_name}! `;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2">
          {getDashboardMessage()}
        </h1>
        <p className="text-blue-100">
          Welcome to your flying club dashboard. Here's what's happening today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upcoming Bookings</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.upcomingBookings}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserGroupIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <WrenchScrewdriverIcon className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Aircraft</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.activeAircraft}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Defects</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.pendingDefects}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Bookings */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Upcoming Bookings</h3>
          </div>
          <div className="p-6">
            {upcomingBookings.length > 0 ? (
              <div className="space-y-4">
                {upcomingBookings.map(booking => (
                  <div key={booking.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                    <div>
                      <p className="font-medium text-gray-900">
                        {booking.aircraft_registration} - {booking.purpose}
                      </p>
                      <p className="text-sm text-gray-600">
                        {booking.student_name} with {booking.instructor_name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDateTime(booking.start_time)}
                      </p>
                    </div>
                    <div className="flex items-center text-blue-600">
                      <ClockIcon className="w-4 h-4 mr-1" />
                      <span className="text-sm">
                        {formatDateTime(booking.start_time).split(' ')[1]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No upcoming bookings</p>
            )}
          </div>
        </div>

        {/* Expiring Items */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Items Expiring Soon</h3>
          </div>
          <div className="p-6">
            {expiringItems.length > 0 ? (
              <div className="space-y-4">
                {expiringItems.map((item, index) => {
                  const daysUntil = getDaysUntilExpiry(item.expires_on);
                  const expired = isExpired(item.expires_on);
                  const expiringSoon = isExpiringSoon(item.expires_on);
                  
                  return (
                    <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                      <div>
                        <p className="font-medium text-gray-900">{item.description}</p>
                        <p className="text-sm text-gray-600">
                          {item.student_name || item.aircraft_registration}
                        </p>
                        <p className="text-sm text-gray-500">
                          Expires: {formatDate(item.expires_on)}
                        </p>
                      </div>
                      <div className={`flex items-center ${expired ? 'text-red-600' : expiringSoon ? 'text-yellow-600' : 'text-green-600'}`}>
                        <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                        <span className="text-sm">
                          {expired ? 'Expired' : `${daysUntil} days`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No expiring items</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
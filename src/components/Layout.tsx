import { ReactNode, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { 
  Bars3Icon, 
  XMarkIcon,
  HomeIcon,
  CalendarIcon,
  UserGroupIcon,
  AcademicCapIcon,
  WrenchScrewdriverIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CogIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { ROLE_LABELS, hasPermission } from '../lib/utils';
import toast from 'react-hot-toast';

interface LayoutProps {
  children: ReactNode;
}

interface NavigationItem {
  name: string;
  href: string;
  icon: any;
  roles: string[];
}

const navigation: NavigationItem[] = [
  { name: 'Dashboard', href: '/', icon: HomeIcon, roles: ['admin', 'cfi', 'instructor', 'student', 'dispatcher', 'member', 'maintenance'] },
  { name: 'Bookings', href: '/bookings', icon: CalendarIcon, roles: ['admin', 'cfi', 'instructor', 'student', 'dispatcher', 'member'] },
  { name: 'Students', href: '/students', icon: UserGroupIcon, roles: ['admin', 'cfi', 'instructor', 'dispatcher'] },
  { name: 'Training', href: '/training', icon: AcademicCapIcon, roles: ['admin', 'cfi', 'instructor', 'student'] },
  { name: 'Aircraft', href: '/aircraft', icon: WrenchScrewdriverIcon, roles: ['admin', 'cfi', 'dispatcher', 'maintenance'] },
  { name: 'Maintenance', href: '/maintenance', icon: WrenchScrewdriverIcon, roles: ['admin', 'maintenance', 'cfi'] },
  { name: 'Billing', href: '/billing', icon: DocumentTextIcon, roles: ['admin', 'cfi', 'dispatcher'] },
  { name: 'Reports', href: '/reports', icon: ChartBarIcon, roles: ['admin', 'cfi', 'dispatcher'] },
  { name: 'Settings', href: '/settings', icon: CogIcon, roles: ['admin', 'cfi'] },
];

export default function Layout({ children }: LayoutProps) {
  const { profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Error signing out');
    }
  };

  const filteredNavigation = navigation.filter(item => 
    profile ? hasPermission(profile.role, item.roles) : false
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">FC</span>
            </div>
            <span className="text-lg font-semibold text-gray-900">Flying Club</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {filteredNavigation.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <item.icon className="w-5 h-5 mr-3 text-gray-500" />
              {item.name}
            </a>
          ))}
        </nav>

        {profile && (
          <div className="border-t border-gray-200 px-4 py-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {profile.first_name[0]}{profile.last_name[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {profile.first_name} {profile.last_name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {ROLE_LABELS[profile.role]}
                </p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3 text-gray-500" />
              Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-500 hover:text-gray-700"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">FC</span>
              </div>
              <span className="text-lg font-semibold text-gray-900">Flying Club</span>
            </div>
            <div className="w-6"></div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
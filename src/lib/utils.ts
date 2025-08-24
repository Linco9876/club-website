import { format, parseISO } from 'date-fns';
import { enAU } from 'date-fns/locale';
import { DATE_FORMAT, DATETIME_FORMAT, CURRENCY_SYMBOL } from './constants';

// Date formatting utilities for Australian locale
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, DATE_FORMAT, { locale: enAU });
}

export function formatDateTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, DATETIME_FORMAT, { locale: enAU });
}

export function formatTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'HH:mm', { locale: enAU });
}

// Role -> human label used in the UI
export const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  cfi: 'CFI/Senior Instructor',
  instructor: 'Instructor',
  student: 'Student',
  dispatcher: 'Dispatcher',
  member: 'Member/Pilot',
  maintenance: 'Maintenance',
}

// Currency formatting for Australian dollars
export function formatCurrency(amount: number): string {
  return `${CURRENCY_SYMBOL}${amount.toFixed(2)}`;
}

// Flight time formatting (decimal hours to hours:minutes)
export function formatFlightTime(decimalHours: number): string {
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  return `${hours}:${minutes.toString().padStart(2, '0')}`;
}

// Parse flight time string (HH:MM) to decimal hours
export function parseFlightTime(timeString: string): number {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours + (minutes / 60);
}

// Calculate flight time from hobbs start/end
export function calculateFlightTime(start: number, end: number): number {
  return Math.max(0, end - start);
}

// Validation utilities
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  // Australian phone number validation (mobile and landline)
  const phoneRegex = /^(\+61|0)[2-9]\d{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

export function isValidRegistration(registration: string): boolean {
  // Australian aircraft registration validation
  const regexVH = /^VH-[A-Z]{3}$/;
  return regexVH.test(registration.toUpperCase());
}

// Generate unique booking reference
export function generateBookingReference(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 4);
  return `BK${timestamp.toUpperCase()}${random.toUpperCase()}`;
}

// Calculate aircraft utilisation percentage
export function calculateUtilisation(hoursFlown: number, hoursAvailable: number): number {
  if (hoursAvailable === 0) return 0;
  return Math.min(100, (hoursFlown / hoursAvailable) * 100);
}

// Check if date is within range
export function isDateWithinRange(date: Date, startDate: Date, endDate: Date): boolean {
  return date >= startDate && date <= endDate;
}

// Get role permissions
export function hasPermission(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}

// Tailwind CSS class utility
export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

// Generate initials from name
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Calculate days until expiry
export function getDaysUntilExpiry(expiryDate: string): number {
  const today = new Date();
  const expiry = parseISO(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Check if item is expiring soon (within 30 days)
export function isExpiringSoon(expiryDate: string): boolean {
  const daysUntilExpiry = getDaysUntilExpiry(expiryDate);
  return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
}

// Check if item is expired
export function isExpired(expiryDate: string): boolean {
  return getDaysUntilExpiry(expiryDate) < 0;
}

// Format hobbs/tach time with proper precision
export function formatHobbsTime(time: number): string {
  return time.toFixed(1);
}
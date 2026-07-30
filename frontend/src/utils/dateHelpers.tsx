import { format, parse, isValid, addDays, startOfWeek, endOfWeek } from 'date-fns';

export const formatDate = (date: Date | string | null, pattern: string = 'PPP'): string => {
  if (!date) return '';
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return isValid(dateObj) ? format(dateObj, pattern) : '';
};

export const formatTime = (date: Date | string | null, pattern: string = 'h:mm a'): string => {
  if (!date) return '';
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return isValid(dateObj) ? format(dateObj, pattern) : '';
};

export const formatDateTime = (
  date: Date | string | null, 
  datePattern: string = 'PPP', 
  timePattern: string = 'h:mm a'
): string => {
  if (!date) return '';
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (!isValid(dateObj)) return '';
  return `${format(dateObj, datePattern)} at ${format(dateObj, timePattern)}`;
};

export const getWeekRange = (date: Date = new Date()): { start: Date; end: Date } => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return { start, end };
};

export const getWeekDays = (date: Date = new Date()): Date[] => {
  const { start, end } = getWeekRange(date);
  const days: Date[] = [];
  let current = start;
  while (current <= end) {
    days.push(current);
    current = addDays(current, 1);
  }
  return days;
};

export const isToday = (date: Date | string): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return isValid(dateObj) && format(dateObj, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
};

export const isPastDate = (date: Date | string): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return isValid(dateObj) && dateObj < new Date();
};

export const getDayName = (dayIndex: number): string => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return days[dayIndex] || 'Unknown';
};

export const timeToMinutes = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

export const minutesToTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

export const generateTimeSlots = (
  startTime: string, 
  endTime: string, 
  durationMinutes: number
): Array<{ start: string; end: string; duration: number }> => {
  const slots: Array<{ start: string; end: string; duration: number }> = [];
  let start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  
  while (start + durationMinutes <= end) {
    slots.push({
      start: minutesToTime(start),
      end: minutesToTime(start + durationMinutes),
      duration: durationMinutes
    });
    start += durationMinutes;
  }
  
  return slots;
};

export const getErrorMessage = (error: any): string => {
  return error.response?.data?.detail || error.message || 'An unexpected error occurred';
};
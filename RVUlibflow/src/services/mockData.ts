import type { BookItem, BorrowRecord, EntryLog, StudentProfile } from '../types/models';
import { todayDate } from '../utils/dateTime';

export const students: StudentProfile[] = [
  { id: 'RVU001', name: 'Aarav Sharma', department: 'CSE', year: '3rd Year' },
  { id: 'RVU002', name: 'Diya Nair', department: 'ECE', year: '2nd Year' },
  { id: 'RVU003', name: 'Rohan Verma', department: 'BBA', year: '1st Year' },
];

export const studentByUsn: Record<string, string> = {
  '1RV21CS001': 'Arjun Mehta',
  '1RV21CS002': 'Rahul Sharma',
  RVU001: 'Aarav Sharma',
  RVU002: 'Diya Nair',
  RVU003: 'Rohan Verma',
};

export const initialLogs: EntryLog[] = [
  {
    id: 'L1',
    studentId: 'RVU001',
    studentName: 'Aarav Sharma',
    date: todayDate(),
    entryTime: '09:10',
    exitTime: '12:30',
  },
  {
    id: 'L2',
    studentId: 'RVU001',
    studentName: 'Aarav Sharma',
    date: todayDate(),
    entryTime: '14:05',
  },
  {
    id: 'L3',
    studentId: 'RVU002',
    studentName: 'Diya Nair',
    date: todayDate(),
    entryTime: '10:20',
    exitTime: '11:40',
  },
];

export const initialBooks: BorrowRecord[] = [
  {
    id: 'B1',
    studentId: 'RVU001',
    studentName: 'Aarav Sharma',
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '9780262033848',
    borrowDate: '2026-03-20',
    dueDate: '2026-04-10',
    status: 'Active',
    fine: 0,
  },
  {
    id: 'B2',
    studentId: 'RVU001',
    studentName: 'Aarav Sharma',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    borrowDate: '2026-03-01',
    dueDate: '2026-03-18',
    status: 'Overdue',
    fine: 0,
  },
  {
    id: 'B3',
    studentId: 'RVU002',
    studentName: 'Diya Nair',
    title: 'Digital Design',
    author: 'M. Morris Mano',
    isbn: '9780134549897',
    borrowDate: '2026-03-10',
    dueDate: '2026-03-30',
    returnedDate: '2026-03-28',
    status: 'Returned',
    fine: 0,
  },
];

export const initialCatalogue: BookItem[] = [
  {
    id: 'C1',
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '9780262033848',
    totalCopies: 6,
    availableCopies: 2,
  },
  {
    id: 'C2',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    totalCopies: 4,
    availableCopies: 0,
  },
  {
    id: 'C3',
    title: 'Digital Design',
    author: 'M. Morris Mano',
    isbn: '9780134549897',
    totalCopies: 5,
    availableCopies: 3,
  },
  {
    id: 'C4',
    title: 'Database System Concepts',
    author: 'Abraham Silberschatz',
    isbn: '9780078022159',
    totalCopies: 7,
    availableCopies: 4,
  },
];

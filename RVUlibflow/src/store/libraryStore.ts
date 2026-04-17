import { create } from 'zustand';

import { fetchBorrowRecords, fetchCatalogue, fetchEntryLogs, fetchStudents } from '../services/libraryService';
import type { BookItem, BorrowRecord, EntryLog, StudentProfile } from '../types/models';
import { isDatePast, nowTime, todayDate } from '../utils/dateTime';

type LibraryState = {
  students: StudentProfile[];
  logs: EntryLog[];
  books: BorrowRecord[];
  catalogue: BookItem[];
  loading: boolean;
  error: string | null;
  networkError: string | null;
  maxCapacity: number;
  hydrate: () => Promise<void>;
  addEntry: (studentId: string) => { ok: boolean; message: string };
  recordExit: (studentId: string) => { ok: boolean; message: string };
  issueBook: (studentId: string, title: string, dueDate: string) => { ok: boolean; message: string };
  returnBook: (bookId: string) => { ok: boolean; message: string };
  renewBook: (bookId: string) => { ok: boolean; message: string; dueDate?: string };
  addBook: (book: Pick<BookItem, 'title' | 'author' | 'isbn' | 'totalCopies'>) => { ok: boolean; message: string };
  removeBook: (bookId: string) => { ok: boolean; message: string };
  updateStudentProfile: (studentId: string, payload: { name: string; contactNumber: string }) => { ok: boolean; message: string };
  retryNetwork: () => Promise<void>;
  markOverdues: () => void;
};

const PER_DAY_FINE = 5;

function addDays(date: string, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysOverdue(dueDate: string) {
  const today = new Date(todayDate());
  const due = new Date(dueDate);
  const diffMs = today.getTime() - due.getTime();
  return diffMs > 0 ? Math.ceil(diffMs / (1000 * 60 * 60 * 24)) : 0;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  students: [],
  logs: [],
  books: [],
  catalogue: [],
  loading: false,
  error: null,
  networkError: null,
  maxCapacity: 100,
  hydrate: async () => {
    set({ loading: true, error: null });
    try {
      const [students, logs, books, catalogue] = await Promise.all([
        fetchStudents(),
        fetchEntryLogs(),
        fetchBorrowRecords(),
        fetchCatalogue(),
      ]);
      set({ students, logs, books, catalogue, loading: false, networkError: null });
      get().markOverdues();
    } catch {
      set({
        loading: false,
        error: 'Unable to load library data',
        networkError: 'No connection — retrying...',
      });
    }
  },
  retryNetwork: async () => {
    await get().hydrate();
  },
  addEntry: (studentId) => {
    const { logs, students, maxCapacity } = get();
    const activeCount = logs.filter((log) => !log.exitTime).length;
    if (activeCount >= maxCapacity) {
      return { ok: false, message: 'Library at full capacity' };
    }
    const trimmedId = studentId.trim().toUpperCase();
    const student = students.find((item) => item.id === trimmedId);
    if (!student) {
      return { ok: false, message: 'Student ID not found' };
    }
    const activeEntry = logs.find(
      (log) => log.studentId === trimmedId && !log.exitTime,
    );
    if (activeEntry) {
      return { ok: false, message: 'Entry already active. Record exit first.' };
    }
    const newLog: EntryLog = {
      id: `L-${Date.now()}`,
      studentId: trimmedId,
      studentName: student.name,
      date: todayDate(),
      entryTime: nowTime(),
    };
    set({ logs: [newLog, ...logs] });
    return { ok: true, message: 'Entry recorded successfully' };
  },
  recordExit: (studentId) => {
    const trimmedId = studentId.trim().toUpperCase();
    let updated = false;
    set((state) => ({
      logs: state.logs.map((log) => {
        if (log.studentId === trimmedId && !log.exitTime && !updated) {
          updated = true;
          return { ...log, exitTime: nowTime() };
        }
        return log;
      }),
    }));
    return updated
      ? { ok: true, message: 'Exit recorded successfully' }
      : { ok: false, message: 'No active entry found for this student' };
  },
  issueBook: (studentId, title, dueDate) => {
    const { books, students, catalogue } = get();
    const trimmedId = studentId.trim().toUpperCase();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return { ok: false, message: 'Book title is required' };
    }
    const student = students.find((item) => item.id === trimmedId);
    if (!student) {
      return { ok: false, message: 'Student ID not found' };
    }
    const newBook: BorrowRecord = {
      id: `B-${Date.now()}`,
      studentId: trimmedId,
      studentName: student.name,
      title: trimmedTitle,
      borrowDate: todayDate(),
      dueDate,
      status: isDatePast(dueDate) ? 'Overdue' : 'Active',
      fine: 0,
    };
    set({
      books: [newBook, ...books],
      catalogue: catalogue.map((item) =>
        item.title.toLowerCase() === trimmedTitle.toLowerCase() && item.availableCopies > 0
          ? { ...item, availableCopies: item.availableCopies - 1 }
          : item,
      ),
    });
    return { ok: true, message: 'Book issued successfully' };
  },
  returnBook: (bookId) => {
    let changed = false;
    set((state) => ({
      books: state.books.map((book) => {
        if (book.id === bookId && book.status !== 'Returned') {
          changed = true;
          return { ...book, status: 'Returned', returnedDate: todayDate() };
        }
        return book;
      }),
    }));
    return changed
      ? { ok: true, message: 'Book returned successfully' }
      : { ok: false, message: 'Book record not found or already returned' };
  },
  renewBook: (bookId) => {
    let nextDue = '';
    let changed = false;
    set((state) => ({
      books: state.books.map((book) => {
        if (book.id === bookId && book.status === 'Active') {
          changed = true;
          nextDue = addDays(book.dueDate, 7);
          return { ...book, dueDate: nextDue };
        }
        return book;
      }),
    }));
    return changed
      ? { ok: true, message: `Loan renewed — new due date: ${nextDue}`, dueDate: nextDue }
      : { ok: false, message: 'Only active loans can be renewed' };
  },
  addBook: (book) => {
    const title = book.title.trim();
    if (!title || !book.author.trim() || !book.isbn.trim() || Number(book.totalCopies) <= 0) {
      return { ok: false, message: 'Fill all book fields correctly' };
    }
    const newBook: BookItem = {
      id: `C-${Date.now()}`,
      title,
      author: book.author.trim(),
      isbn: book.isbn.trim(),
      totalCopies: Number(book.totalCopies),
      availableCopies: Number(book.totalCopies),
    };
    set((state) => ({ catalogue: [newBook, ...state.catalogue] }));
    return { ok: true, message: 'Book added to catalogue' };
  },
  removeBook: (bookId) => {
    const state = get();
    const book = state.catalogue.find((item) => item.id === bookId);
    if (!book) {
      return { ok: false, message: 'Book not found' };
    }
    const activeLoans = state.books.some(
      (loan) => loan.title.toLowerCase() === book.title.toLowerCase() && loan.status !== 'Returned',
    );
    if (activeLoans) {
      return { ok: false, message: 'Cannot remove while active loans exist' };
    }
    set((prev) => ({ catalogue: prev.catalogue.filter((item) => item.id !== bookId) }));
    return { ok: true, message: 'Book removed successfully' };
  },
  updateStudentProfile: (studentId, payload) => {
    set((state) => ({
      students: state.students.map((student) =>
        student.id === studentId
          ? { ...student, name: payload.name, contactNumber: payload.contactNumber }
          : student,
      ),
    }));
    return { ok: true, message: 'Profile updated successfully' };
  },
  markOverdues: () => {
    set((state) => ({
      books: state.books.map((book) => {
        if (book.status === 'Returned') {
          return book;
        }
        const overdueDays = daysOverdue(book.dueDate);
        return {
          ...book,
          status: isDatePast(book.dueDate) ? 'Overdue' : 'Active',
          fine: overdueDays * PER_DAY_FINE,
        };
      }),
    }));
  },
}));

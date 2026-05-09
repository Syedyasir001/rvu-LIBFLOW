import { create } from 'zustand';
import { BASE_URL } from '../config/apiConfig';
import {
  getBorrowedBooks,
  getCatalogue,
  getEntryLogs,
  getStudents,
  issueBook as apiIssueBook,
  returnBook as apiReturnBook,
  renewBook as apiRenewBook,
  getInsideStudents,
  scanUsn,
} from '../services/libraryService';
import type { BookItem, BorrowRecord, EntryLog, StudentProfile } from '../types/models';

// Lazy import to avoid circular dependency
let _useAuthStore: any = null;
function getAuthToken() {
  if (!_useAuthStore) {
    _useAuthStore = require('./authStore').useAuthStore;
  }
  return _useAuthStore.getState().token;
}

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
  addEntry: (usn: string) => Promise<{ ok: boolean; message: string }>;
  recordExit: (usn: string) => Promise<{ ok: boolean; message: string }>;
  issueBook: (studentId: string, bookId: string, dueDate: string) => Promise<{ ok: boolean; message: string }>;
  returnBook: (borrowId: string) => Promise<{ ok: boolean; message: string }>;
  renewBook: (borrowId: string) => Promise<{ ok: boolean; message: string; dueDate?: string }>;
  addBook: (book: Pick<BookItem, 'title' | 'author' | 'isbn' | 'totalCopies'>) => Promise<{ ok: boolean; message: string }>;
  removeBook: (bookId: string) => Promise<{ ok: boolean; message: string }>;
  updateStudentProfile: (studentId: string, payload: { name: string; contactNumber: string }) => Promise<{ ok: boolean; message: string }>;
  retryNetwork: () => Promise<void>;
};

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
      const token = getAuthToken();
      const [students, logs, books, catalogue, insideData] = await Promise.all([
        getStudents(),
        getEntryLogs(),
        getBorrowedBooks(),
        getCatalogue(),
        getInsideStudents(token || ''),
      ]);
      set({
        students: students?.data?.students || students || [],
        logs: logs?.data?.logs || logs || [],
        books: books?.data?.records || books || [],
        catalogue: catalogue?.data?.books || catalogue || [],
        maxCapacity: insideData?.data?.capacity || 100,
        loading: false,
        networkError: null,
      });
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

  addEntry: async (usn) => {
    try {
      const token = getAuthToken();
      const result = await scanUsn(usn, token || '');
      if (result.success && result.data) {
        await get().hydrate();
        return { ok: true, message: result.message };
      }
      return { ok: false, message: result.message || 'Failed to record entry' };
    } catch (err: any) {
      return { ok: false, message: err.message || 'Failed to record entry' };
    }
  },

  recordExit: async (usn) => {
    try {
      const token = getAuthToken();
      const result = await scanUsn(usn, token || '');
      if (result.success && result.data) {
        await get().hydrate();
        return { ok: true, message: result.message };
      }
      return { ok: false, message: result.message || 'Failed to record exit' };
    } catch (err: any) {
      return { ok: false, message: err.message || 'Failed to record exit' };
    }
  },

  issueBook: async (studentId, bookId, dueDate) => {
    try {
      const result = await apiIssueBook(studentId, bookId, dueDate);
      if (result.success) {
        await get().hydrate();
        return { ok: true, message: 'Book issued successfully' };
      }
      return { ok: false, message: result.message };
    } catch (err: any) {
      return { ok: false, message: err.message || 'Failed to issue book' };
    }
  },

  returnBook: async (borrowId) => {
    try {
      const result = await apiReturnBook(borrowId);
      if (result.success) {
        await get().hydrate();
        return { ok: true, message: 'Book returned successfully' };
      }
      return { ok: false, message: result.message };
    } catch (err: any) {
      return { ok: false, message: err.message || 'Failed to return book' };
    }
  },

  renewBook: async (borrowId) => {
    try {
      const result = await apiRenewBook(borrowId);
      if (result.success) {
        await get().hydrate();
        return { ok: true, message: 'Book renewed successfully', dueDate: result.data?.dueDate };
      }
      return { ok: false, message: result.message };
    } catch (err: any) {
      return { ok: false, message: err.message || 'Failed to renew book' };
    }
  },

  addBook: async (_book) => {
    return { ok: false, message: 'Add book not implemented yet' };
  },

  removeBook: async (_bookId) => {
    return { ok: false, message: 'Remove book not implemented yet' };
  },

  updateStudentProfile: async (studentId: string, payload: { name: string; contactNumber: string }) => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/student/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Update failed' }));
        return { ok: false, message: error.message || 'Update failed' };
      }
      await get().hydrate();
      return { ok: true, message: 'Profile updated successfully' };
    } catch (err: any) {
      return { ok: false, message: err.message || 'Failed to update profile' };
    }
  },
}));

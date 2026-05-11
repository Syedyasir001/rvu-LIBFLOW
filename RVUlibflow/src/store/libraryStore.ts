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

const fallbackCatalogue: BookItem[] = [
  { id: 'fb1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', totalCopies: 5, availableCopies: 3 },
  { id: 'fb2', title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', totalCopies: 4, availableCopies: 2 },
  { id: 'fb3', title: '1984', author: 'George Orwell', isbn: '9780451524935', totalCopies: 6, availableCopies: 4 },
  { id: 'fb4', title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141439518', totalCopies: 3, availableCopies: 1 },
  { id: 'fb5', title: 'The Catcher in the Rye', author: 'J.D. Salinger', isbn: '9780316769488', totalCopies: 4, availableCopies: 0 },
  { id: 'fb6', title: 'Brave New World', author: 'Aldous Huxley', isbn: '9780060850524', totalCopies: 5, availableCopies: 5 },
  { id: 'fb7', title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780547928227', totalCopies: 7, availableCopies: 2 },
  { id: 'fb8', title: 'Fahrenheit 451', author: 'Ray Bradbury', isbn: '9781451673319', totalCopies: 3, availableCopies: 3 },
];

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
  catalogue: fallbackCatalogue,
  loading: false,
  error: null,
  networkError: null,
  maxCapacity: 100,

  hydrate: async () => {
    set({ loading: true, error: null });
    try {
      const token = getAuthToken();
      const [students, logs, books, catalogue, insideData] = await Promise.all([
        getStudents(token || ''),
        getEntryLogs(token || ''),
        getBorrowedBooks(token || ''),
        getCatalogue(token || ''),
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
        error: null,
      });
    } catch (err: any) {
      const errorMessage = err?.message || '';
      
      // Detect if it's a network error vs API error
      const isNetworkError = 
        errorMessage.includes('Network request failed') ||
        errorMessage.includes('fetch failed') ||
        errorMessage.includes('ECONNREFUSED') ||
        errorMessage.includes('socket') ||
        !err?.message;

      const isAuthError = 
        errorMessage.includes('Session expired') ||
        errorMessage.includes('401') ||
        errorMessage.includes('Unauthorized') ||
        errorMessage.includes('Forbidden');

      set((s) => ({
        loading: false,
        error: isAuthError 
          ? 'Session expired. Please log in again.' 
          : isNetworkError 
            ? null  // Network error shows as networkError below
            : 'Server error. Please try again.',
        networkError: isNetworkError ? 'No connection — retrying...' : null,
        catalogue: s.catalogue.length ? s.catalogue : fallbackCatalogue,
      }));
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

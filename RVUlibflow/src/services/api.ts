import { useAuthStore } from '../store/authStore';

const BASE_URL = 'http://localhost:3000/api';

async function request(path: string, options: RequestInit = {}) {
  const token = useAuthStore.getState().token;
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token ?? ''}`,
        ...(options.headers ?? {}),
      },
    });
    if (response.status === 401) {
      useAuthStore.getState().logout();
      throw new Error('Unauthorized');
    }
    if (!response.ok) {
      throw new Error('Request failed');
    }
    return response.json();
  } catch (error) {
    throw error;
  }
}

export async function getStudentLogs(studentId: string) {
  return request(`/logs/${studentId}`);
}

export async function getBorrowedBooks(studentId: string) {
  return request(`/books/borrowed/${studentId}`);
}

export async function recordEntry(studentId: string) {
  return request('/entry', { method: 'POST', body: JSON.stringify({ studentId }) });
}

export async function recordExit(studentId: string) {
  return request('/exit', { method: 'POST', body: JSON.stringify({ studentId }) });
}

export async function issueBook(studentId: string, bookTitle: string, dueDate: string) {
  return request('/books/issue', {
    method: 'POST',
    body: JSON.stringify({ studentId, bookTitle, dueDate }),
  });
}

export async function returnBook(borrowId: string) {
  return request(`/books/return/${borrowId}`, { method: 'POST' });
}

export async function getAllStudents() {
  return request('/students');
}

export async function getAllBooks() {
  return request('/books');
}

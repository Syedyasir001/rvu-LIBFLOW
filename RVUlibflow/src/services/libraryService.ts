import { BASE_URL } from '../config/apiConfig';

async function request(path: string, options: RequestInit = {}, token?: string) {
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
      throw new Error('Session expired. Please log in again.');
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Request failed');
    }
    return response.json();
  } catch (error) {
    throw error;
  }
}

export async function fetchStudents() {
  const data = await request('/staff/students');
  return data.data?.students || [];
}

export async function fetchEntryLogs() {
  const data = await request('/entry/logs');
  return data.data?.logs || [];
}

export async function fetchBorrowRecords() {
  const data = await request('/student/borrowed-books');
  return data.data?.records || [];
}

export async function fetchCatalogue() {
  const data = await request('/student/catalogue');
  return data.data?.books || [];
}

export async function getStudents(token?: string) {
  return request('/staff/students', {}, token);
}

export async function getEntryLogs(token?: string) {
  return request('/student/entry-logs', {}, token);
}

export async function getBorrowedBooks(token?: string) {
  return request('/student/borrowed-books', {}, token);
}

export async function getCatalogue(token?: string) {
  return request('/student/catalogue', {}, token);
}



export async function issueBook(studentId: string, bookId: string, dueDate: string) {
  return request('/books/issue', {
    method: 'POST',
    body: JSON.stringify({ studentId, book: bookId, dueDate }),
  });
}

export async function returnBook(borrowId: string) {
  return request(`/books/${borrowId}/return`, { method: 'POST' });
}

export async function renewBook(borrowId: string) {
  return request(`/student/borrowed-books/${borrowId}/renew`, { method: 'PATCH' });
}

export async function getInsideStudents(token: string) {
  // Return empty data for students - they don't need to see who is inside
  return { success: true, data: { students: [], capacity: 100 } };
}

export async function scanUsn(usn: string, token: string) {
  return request('/entry/scan', {
    method: 'POST',
    body: JSON.stringify({ usn }),
  }, token);
}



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

export async function getStudents() {
  return request('/staff/students');
}

export async function getEntryLogs() {
  return request('/entry/logs');
}

export async function getBorrowedBooks() {
  return request('/student/borrowed-books');
}

export async function getCatalogue() {
  return request('/student/catalogue');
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
  return request('/entry/inside', { method: 'GET' }, token);
}

export async function scanUsn(usn: string, token: string) {
  return request('/entry/scan', {
    method: 'POST',
    body: JSON.stringify({ usn }),
  }, token);
}



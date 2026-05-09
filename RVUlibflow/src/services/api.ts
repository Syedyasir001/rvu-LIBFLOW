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
      // Token expired - caller should handle logout
      throw new Error('Unauthorized');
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

export async function registerStudent(data: {
  name: string;
  email: string;
  password: string;
  usn: string;
  branch: string;
  semester: string;
  section: string;
}) {
  return request('/auth/register/student', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function registerStaff(data: {
  name: string;
  email: string;
  password: string;
}) {
  return request('/auth/register/staff', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function login(role: string, email: string, password: string) {
  const response = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return response;
}

export async function refreshToken(token: string) {
  return request('/auth/refresh-token', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export async function getStudentLogs(studentId: string) {
  return request(`/entry/logs?studentId=${studentId}`);
}

export async function getBorrowedBooks(_studentId: string) {
  return request(`/student/borrowed-books`);
}

export async function recordEntry(studentId: string) {
  return request('/entry/record-entry', {
    method: 'POST',
    body: JSON.stringify({ studentId }),
  });
}

export async function recordExit(studentId: string) {
  return request('/entry/record-exit', {
    method: 'POST',
    body: JSON.stringify({ studentId }),
  });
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

export async function getAllStudents() {
  return request('/staff/students');
}

export async function getAllBooks() {
  return request('/books');
}



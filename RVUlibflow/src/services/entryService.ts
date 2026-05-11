import { BASE_URL } from '../config/apiConfig';

interface ScanResult {
  success: boolean;
  action?: 'entry_recorded' | 'exit_recorded';
  message: string;
  data?: {
    action?: 'entry_recorded' | 'exit_recorded';
    student?: {
      name: string;
      usn: string;
      branch?: string;
    };
    entryTime?: string;
    exitTime?: string;
    durationMinutes?: number;
    currentlyInside?: number;
    capacity?: number;
  };
  error?: string;
}

interface InsideResult {
  success: boolean;
  data?: {
    count: number;
    capacity: number;
    students: Array<{
      entryLogId: string;
      student: {
        name: string;
        usn: string;
        branch?: string;
        semester?: number;
        section?: string;
      };
      entryTime: string;
    }>;
  };
}

interface StudentStatusResult {
  success: boolean;
  data?: {
    student: {
      name: string;
      usn: string;
      branch: string;
      semester: number;
      section: string;
      isActive: boolean;
    };
    isInside: boolean;
    activeEntry?: {
      entryTime: string;
      durationMinutes: number;
    };
  };
}

export async function scanUsn(usn: string, token: string): Promise<ScanResult> {
  const response = await fetch(`${BASE_URL}/entry/scan-usn`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ usn }),
  });
  if (response.status === 401) {
    return { success: false, message: 'Session expired. Please log in again.' };
  }
  return response.json();
}

export async function getInsideStudents(token: string): Promise<InsideResult> {
  const response = await fetch(`${BASE_URL}/entry/inside`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (response.status === 401) {
    return { success: false };
  }
  return response.json();
}

export async function getStudentStatus(usn: string, token: string): Promise<StudentStatusResult> {
  const response = await fetch(`${BASE_URL}/entry/student/${encodeURIComponent(usn)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (response.status === 401) {
    return { success: false };
  }
  return response.json();
}

export async function recordEntryByUsn(usn: string, token: string): Promise<ScanResult> {
  const response = await fetch(`${BASE_URL}/entry/record-entry`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ usn }),
  });
  if (response.status === 401) {
    return { success: false, message: 'Session expired. Please log in again.' };
  }
  return response.json();
}

export async function recordExitByUsn(usn: string, token: string): Promise<ScanResult> {
  const response = await fetch(`${BASE_URL}/entry/record-exit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ usn }),
  });
  if (response.status === 401) {
    return { success: false, message: 'Session expired. Please log in again.' };
  }
  return response.json();
}

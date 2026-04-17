export type EntryLog = {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  entryTime: string;
  exitTime?: string;
};

export type BookStatus = 'Active' | 'Overdue' | 'Returned';

export type BorrowRecord = {
  id: string;
  studentId: string;
  studentName: string;
  author?: string;
  isbn?: string;
  title: string;
  borrowDate: string;
  dueDate: string;
  returnedDate?: string;
  status: BookStatus;
  fine?: number;
};

export type StudentProfile = {
  id: string;
  name: string;
  department: string;
  year: string;
  contactNumber?: string;
};

export type BookItem = {
  id: string;
  title: string;
  author: string;
  isbn: string;
  totalCopies: number;
  availableCopies: number;
};

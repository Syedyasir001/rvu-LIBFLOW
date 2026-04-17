import { initialBooks, initialCatalogue, initialLogs, students } from './mockData';

const latency = (ms = 250) =>
  new Promise<void>((resolve) => {
    setTimeout(() => resolve(), ms);
  });

export async function fetchStudents() {
  await latency();
  return students;
}

export async function fetchEntryLogs() {
  await latency();
  return initialLogs;
}

export async function fetchBorrowRecords() {
  await latency();
  return initialBooks;
}

export async function fetchCatalogue() {
  await latency();
  return initialCatalogue;
}

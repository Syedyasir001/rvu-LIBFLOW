import { studentByUsn } from './mockData';

export async function getStudentByUSN(usn: string) {
  const key = usn.trim().toUpperCase();
  const name = studentByUsn[key];
  if (!name) {
    return null;
  }
  return { usn: key, name };
}

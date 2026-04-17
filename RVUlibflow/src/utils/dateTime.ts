export function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function nowTime() {
  return new Date().toTimeString().slice(0, 5);
}

export function isDatePast(date: string) {
  const today = new Date(todayDate());
  const compare = new Date(date);
  return compare < today;
}

export function formatDate(date: string) {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

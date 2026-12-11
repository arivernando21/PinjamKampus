
export function toDateString(
  date: Date,
): string {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getTodayWib(): string {
  const date = new Date(
    Date.now() + 7 * 60 * 60 * 1000,
  );

  return date.toISOString().slice(0, 10);
}

export function parseDateString(
  value: string,
): Date {
  const [year, month, day] =
    value.split("-").map(Number);

  return new Date(
    year,
    month - 1,
    day,
    12,
    0,
    0,
  );
}

export function addDays(
  value: string,
  days: number,
): string {
  const date = parseDateString(value);

  date.setDate(date.getDate() + days);

  return toDateString(date);
}

export function calculateBorrowingDays(
  startDate: string,
  dueDate: string,
): number {
  const start = Date.parse(
    `${startDate}T00:00:00Z`,
  );

  const end = Date.parse(
    `${dueDate}T00:00:00Z`,
  );

  return Math.round(
    (end - start) / 86400000,
  );
}

export function formatBorrowingDate(
  value: string,
): string {
  return parseDateString(
    value,
  ).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

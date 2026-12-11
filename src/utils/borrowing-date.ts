
const DAY_MS = 86400000;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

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
    Date.now() + WIB_OFFSET_MS,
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
    (end - start) / DAY_MS,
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

// Sprint 07: Validasi tanggal kalender
export function isValidDateString(
  value: string,
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const timestamp = Date.parse(
    `${value}T00:00:00Z`,
  );

  if (!Number.isFinite(timestamp)) {
    return false;
  }

  return (
    new Date(timestamp)
      .toISOString()
      .slice(0, 10) === value
  );
}

// Sprint 07: Sisa hari peminjaman
export function getRemainingBorrowingDays(
  dueDate: string,
  today: string = getTodayWib(),
): number {
  return calculateBorrowingDays(
    today,
    dueDate,
  );
}

// Sprint 07: Persentase waktu yang telah berlalu
export function getBorrowingProgress(
  startDate: string,
  dueDate: string,
  today: string = getTodayWib(),
): number {
  const totalDays = calculateBorrowingDays(
    startDate,
    dueDate,
  );

  const elapsedDays = calculateBorrowingDays(
    startDate,
    today,
  );

  if (
    !Number.isFinite(totalDays) ||
    !Number.isFinite(elapsedDays) ||
    totalDays <= 0
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(
        (elapsedDays / totalDays) * 100,
      ),
    ),
  );
}

// Sprint 07: Format timestamp database dalam WIB
export function formatBorrowingTimestamp(
  value: string | null | undefined,
): string {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "-";
  }

  const dateText = date.toLocaleDateString(
    "id-ID",
    {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  const timeText = date.toLocaleTimeString(
    "id-ID",
    {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    },
  );

  return `${dateText}, ${timeText} WIB`;
}

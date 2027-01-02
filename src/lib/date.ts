export const WEEKDAYS: Record<string, string> = {
  1: "Thứ Hai",
  2: "Thứ Ba",
  3: "Thứ Tư",
  4: "Thứ Năm",
  5: "Thứ Sáu",
  6: "Thứ Bảy",
  7: "Chủ nhật",
};

export const today = () => new Date().toLocaleDateString("sv-SE");

export function addDays(date: string, days: number) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export const mondayOf = (date: string) =>
  addDays(date, 1 - (new Date(`${date}T00:00:00Z`).getUTCDay() || 7));
export const showDate = (date: string) => date.split("-").reverse().join("/");

export const money = (value: number) => `${value.toLocaleString("vi-VN")} đ`;

export const showPeriod = (period: string) =>
  period.split("-").reverse().join("/");

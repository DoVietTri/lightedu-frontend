import type { ApiError } from "./apiError";

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = sessionStorage.getItem("token");

  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      ...(!(init.body instanceof FormData) && {
        "Content-Type": "application/json",
      }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...init.headers,
    },
  });

  if (!res.ok) {
    if (res.status === 429) {
      throw {
        message: "Bạn thử quá nhiều lần, hãy đợi một phút",
        status: 429,
      } satisfies ApiError;
    }

    const body: { message?: string | string[] } | null = await res
      .json()
      .catch(() => null);

    throw {
      message: body?.message ?? "Không kết nối được máy chủ",
      status: res.status,
    } satisfies ApiError;
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

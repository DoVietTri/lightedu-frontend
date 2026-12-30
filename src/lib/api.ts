export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = sessionStorage.getItem("token");
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  if (!res.ok) {
    if (res.status === 429)
      throw new Error("Bạn thử quá nhiều lần, hãy đợi một phút");
    const body = await res.json().catch(() => null);
    throw new Error(
      [body?.message ?? "Không kết nối được máy chủ"].flat().join(", "),
    );
  }
  return res.json() as Promise<T>;
}

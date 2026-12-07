export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: isForm ? {} : { "Content-Type": "application/json" },
    body: options.body
      ? isForm
        ? options.body
        : JSON.stringify(options.body)
      : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    if (typeof d === "string") throw new Error(d);
    if (Array.isArray(d) && d[0])
      throw new Error(
        `${String(d[0].loc?.at(-1) ?? "Input")}: ${d[0].msg.replace("Value error, ", "")}`,
      );
    throw new Error("Something went wrong. Please try again.");
  }
  return data;
}

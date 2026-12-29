export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  // Clerk tokens last about a minute, so ask for a fresh one each time.
  let token = null;
  try {
    token = (await window.Clerk?.session?.getToken()) ?? null;
  } catch (err) {
    console.error("Clerk getToken failed:", err);
  }

  let res;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers: {
        ...(isForm ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      body: options.body
        ? isForm
          ? options.body
          : JSON.stringify(options.body)
        : undefined,
    });
  } catch (err) {
    console.error("API network error:", path, err);
    throw new Error(
      err?.message ||
        "Could not reach the server. Please check your connection and try again.",
      { cause: err },
    );
  }

  const rawText = await res.text().catch(() => "");
  let data = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    console.error(
      "API error:",
      path,
      res.status,
      data?.detail ?? rawText.slice(0, 300),
    );
    const d = data?.detail;
    if (typeof d === "string" && d.trim()) throw new Error(d);
    if (Array.isArray(d) && d[0]) {
      throw new Error(
        `${String(d[0].loc?.at(-1) ?? "Input")}: ${String(d[0].msg || "Invalid value").replace("Value error, ", "")}`,
      );
    }
    if (res.status === 413) {
      throw new Error(
        "Image is too large (HTTP 413). Please choose a file under 2 MB.",
      );
    }
    if (res.status === 401) {
      throw new Error(
        "Your session expired (HTTP 401). Please refresh and sign in again.",
      );
    }
    throw new Error(`Request failed (HTTP ${res.status}). Please try again.`);
  }
  return data;
}

const DEFAULT_TIMEOUT_MS = 25_000;
const UPLOAD_TIMEOUT_MS = 60_000;
const RETRYABLE_STATUSES = new Set([502, 503, 504]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const method = (options.method || "GET").toUpperCase();
  const canRetry = method === "GET" || method === "HEAD";
  const timeoutMs =
    options.timeoutMs ?? (isForm ? UPLOAD_TIMEOUT_MS : DEFAULT_TIMEOUT_MS);

  // Clerk tokens last about a minute, so ask for a fresh one each time.
  let token = null;
  try {
    token = (await window.Clerk?.session?.getToken()) ?? null;
  } catch (err) {
    console.error("Clerk getToken failed:", err);
  }

  const { timeoutMs: _unusedTimeout, signal: userSignal, ...fetchOpts } = options;
  void _unusedTimeout;

  let res;
  const maxAttempts = canRetry ? 2 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onUserAbort = () => controller.abort();
    if (userSignal) {
      if (userSignal.aborted) controller.abort();
      else userSignal.addEventListener("abort", onUserAbort, { once: true });
    }

    try {
      res = await fetch(`/api${path}`, {
        ...fetchOpts,
        method,
        signal: controller.signal,
        headers: {
          ...(isForm ? {} : { "Content-Type": "application/json" }),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(fetchOpts.headers || {}),
        },
        body: fetchOpts.body
          ? isForm
            ? fetchOpts.body
            : JSON.stringify(fetchOpts.body)
          : undefined,
      });
    } catch (err) {
      clearTimeout(timer);
      if (userSignal) userSignal.removeEventListener("abort", onUserAbort);

      const timedOut = err?.name === "AbortError" && !userSignal?.aborted;
      if (attempt < maxAttempts && !userSignal?.aborted) {
        await sleep(400);
        continue;
      }
      console.error("API network error:", path, err);
      if (timedOut) {
        throw new Error(
          "The request timed out. The server may be waking up — please try again.",
          { cause: err },
        );
      }
      throw new Error(
        err?.message ||
          "Could not reach the server. Please check your connection and try again.",
        { cause: err },
      );
    }

    clearTimeout(timer);
    if (userSignal) userSignal.removeEventListener("abort", onUserAbort);

    if (attempt < maxAttempts && RETRYABLE_STATUSES.has(res.status)) {
      await sleep(400);
      continue;
    }
    break;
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
    if (res.status === 429) {
      throw new Error(
        "Too many requests right now. Please wait a minute and try again.",
      );
    }
    if (RETRYABLE_STATUSES.has(res.status)) {
      throw new Error(
        "The server is temporarily unavailable. Please try again in a moment.",
      );
    }
    throw new Error(`Request failed (HTTP ${res.status}). Please try again.`);
  }
  return data;
}

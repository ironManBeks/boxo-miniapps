export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

function createAbortError(): DOMException {
  return new DOMException("Aborted", "AbortError");
}

/**
 * Runs async work after a delay, rejecting if the signal aborts first.
 * Used to make setTimeout-based mock API calls cancellable.
 */
export function delay<T>(
  ms: number,
  run: () => T,
  signal?: AbortSignal,
): Promise<T> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? createAbortError());
      return;
    }

    const timer = setTimeout(() => {
      if (signal?.aborted) {
        reject(signal.reason ?? createAbortError());
        return;
      }

      try {
        resolve(run());
      } catch (err) {
        reject(err);
      }
    }, ms);

    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason ?? createAbortError());
      },
      { once: true },
    );
  });
}

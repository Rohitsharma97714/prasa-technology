
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}

interface ApiFailure {
  success: false;
  error?: {
    code?: string;
    message?: string;
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "/api/v1"
  ).replace(/\/+$/, "");

  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new ApiError("Invalid API path.", 0);
  }

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (
    options.body &&
    typeof options.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    15000
  );

  try {
    const response = await fetch(
      `${baseUrl}${path}`,
      {
        ...options,
        headers,
        credentials: "same-origin",
        cache: "no-store",
        signal: controller.signal,
      }
    );

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType =
      response.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      throw new ApiError(
        "The service is currently unavailable.",
        response.status
      );
    }

    const result = (await response.json()) as
      | ApiSuccess<T>
      | ApiFailure;

    if (!response.ok || result.success !== true) {
      throw new ApiError(
        "The request could not be completed. Please try again.",
        response.status
      );
    }

    return result.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      "Unable to connect to the service. Please try again later.",
      0
    );
  } finally {
    clearTimeout(timeout);
  }
}

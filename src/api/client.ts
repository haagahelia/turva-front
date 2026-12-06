import { API_URL } from "@/src/config/api";

export const NETWORK_ERROR_MESSAGE = "Could not connect to the server";
export const NOT_CONFIGURED_MESSAGE =
  "API_URL is not configured. Set EXPO_PUBLIC_API_URL in your .env file.";
  
export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(message: string, status: number, data: unknown = null) {
    super(message);
    this.name = "Error";
    this.status = status;
    this.data = data;
  }

  get isNetworkError() {
    return this.status === 0;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  token?: string | null;
};

function pickMessage(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;

  const body = data as Record<string, unknown>;
  const message = body.error ?? body.message;

  return typeof message === "string" && message.length > 0 ? message : null;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text().catch(() => "");

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, headers, token } = options;

  if (!API_URL) {
    throw new ApiError(NOT_CONFIGURED_MESSAGE, 0);
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
  }

  const data = await readBody(response);

  if (!response.ok) {
    throw new ApiError(
      pickMessage(data) ?? `Request failed with status ${response.status}`,
      response.status,
      data,
    );
  }

  return data as T;
}

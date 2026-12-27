// The backend puts a plain message on every error response. We store it
// on ApiError so the UI can show a friendly toast or inline message.
export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

// One place to turn any thrown value into text that is safe to show users.
export function getErrorMessage(error: unknown, fallback?: string) {
  if (error instanceof ApiError) {
    return error.message || fallback || "Something went wrong. Please try again.";
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback || "Something went wrong. Please try again.";
}

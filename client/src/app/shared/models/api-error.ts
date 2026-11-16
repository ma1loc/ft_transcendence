// The body of a 500 from the API (backend/API/Errors/ApiErrorResponse.cs).
// details: the stack trace, only in development
export type ApiError = {
  statusCode: number;
  message: string;
  details: string | null;
};
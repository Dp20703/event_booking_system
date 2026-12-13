import axios from "axios";

export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  const message = (
    error as { response?: { data?: { message?: unknown } } } | null
  )?.response?.data?.message;

  if (typeof message === "string" && message) {
    return message;
  }

  if (axios.isAxiosError(error)) {
    return fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

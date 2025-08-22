// utils/apiResponse.ts
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown[];
}

export const ApiResponse = {
  success: <T = unknown>(message: string, data?: T): ApiResponse<T> => ({
    success: true,
    message,
    data,
  }),

  error: (message: string, errors?: unknown[]): ApiResponse => ({
    success: false,
    message,
    errors,
  }),
};

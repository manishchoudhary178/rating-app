export class ApiResponse<T = any> {
  constructor(
    public success: boolean,
    public message: string,
    public data?: T,
    public errors?: string[]
  ) {}

  static success<T>(message: string, data?: T): ApiResponse<T> {
    return new ApiResponse(true, message, data);
  }

  static error(message: string, errors?: string[]): ApiResponse {
    return new ApiResponse(false, message, undefined, errors);
  }
}

// For Express response handling
export const sendResponse = (res: any, statusCode: number, apiResponse: ApiResponse) => {
  return res.status(statusCode).json(apiResponse);
};

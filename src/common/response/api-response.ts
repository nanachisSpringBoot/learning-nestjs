export class ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  timestamp: string;

  constructor(success: boolean, message: string, data: T | null = null) {
    this.success = success;
    this.statusCode = success ? 200 : 400;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
  }

  static ok<T>(data: T, message = 'Success'): ApiResponse<T> {
    return new ApiResponse<T>(true, message, data);
  }

  static created<T>(data: T, message = 'Created successfully'): ApiResponse<T> {
    return new ApiResponse<T>(true, message, data);
  }

  static deleted(message = 'Deleted successfully'): ApiResponse<null> {
    return new ApiResponse<null>(true, message, null);
  }

  static error(statusCode: number, message: string): ApiResponse<null> {
    const res = new ApiResponse<null>(false, message, null);
    res.statusCode = statusCode;
    return res;
  }
}

export interface ApiError {
  message: string | string[];
  status: number;
}

export function getErrorMessages(error: ApiError): string[] {
  return Array.isArray(error.message) ? error.message : [error.message];
}

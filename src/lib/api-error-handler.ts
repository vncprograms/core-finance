

import { NextResponse } from "next/server";

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
}


export function withErrorHandling<T extends any[]>(
  handler: (...args: T) => Promise<NextResponse>
) {
  return async (...args: T): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (error) {
      const apiError = error as ApiError;
      
      console.error('API Error:', apiError);

      const statusCode = apiError.statusCode || 500;
      const message = 
        process.env.NODE_ENV === 'production'
          ? 'An error occurred processing your request'
          : apiError.message || 'Internal server error';

      return NextResponse.json(
        {
          error: message,
          ...(process.env.NODE_ENV === 'development' && {
            details: apiError.message,
            stack: apiError.stack,
          }),
        },
        { status: statusCode }
      );
    }
  };
}


export function createErrorResponse(
  message: string,
  statusCode: number = 500,
  error?: Error
) {
  if (error) {
    console.error('API Error Response:', error);
  }

  return NextResponse.json(
    {
      error: message,
      ...(process.env.NODE_ENV === 'development' && error && {
        details: error.message,
      }),
    },
    { status: statusCode }
  );
}


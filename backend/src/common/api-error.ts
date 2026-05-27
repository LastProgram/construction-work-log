import { BadRequestException, NotFoundException } from '@nestjs/common';

export const ApiErrorCode = {
  InvalidQuantity: 'INVALID_QUANTITY',
  InvalidDate: 'INVALID_DATE',
  InvalidDateRange: 'INVALID_DATE_RANGE',
  WorkTypeNotFound: 'WORK_TYPE_NOT_FOUND',
  WorkLogNotFound: 'WORK_LOG_NOT_FOUND',
  ValidationError: 'VALIDATION_ERROR'
} as const;

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];

type ApiErrorBody = {
  code: ApiErrorCode;
  message: string;
};

const apiErrorMessages: Record<ApiErrorCode, string> = {
  INVALID_QUANTITY: 'Invalid quantity',
  INVALID_DATE: 'Invalid date',
  INVALID_DATE_RANGE: 'Invalid date range',
  WORK_TYPE_NOT_FOUND: 'Work type not found',
  WORK_LOG_NOT_FOUND: 'Work log not found',
  VALIDATION_ERROR: 'Validation failed'
};

function createApiErrorBody(code: ApiErrorCode): ApiErrorBody {
  return {
    code,
    message: apiErrorMessages[code]
  };
}

export function createBadRequestApiError(code: ApiErrorCode): BadRequestException {
  return new BadRequestException(createApiErrorBody(code));
}

export function createNotFoundApiError(code: ApiErrorCode): NotFoundException {
  return new NotFoundException(createApiErrorBody(code));
}

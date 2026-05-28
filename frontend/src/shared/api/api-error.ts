const fallbackErrorMessage = 'Не удалось выполнить действие. Попробуйте ещё раз.';

const apiErrorMessages: Record<string, string> = {
  INVALID_QUANTITY: 'Укажите положительный объём работ, не больше 2 знаков после запятой.',
  INVALID_DATE: 'Укажите корректную дату.',
  INVALID_DATE_RANGE: 'Дата начала не должна быть позже даты окончания.',
  WORK_TYPE_NOT_FOUND: 'Выбранный вид работ не найден.',
  WORK_LOG_NOT_FOUND: 'Запись журнала не найдена.',
  VALIDATION_ERROR: 'Проверьте заполнение обязательных полей.'
};

type ApiErrorBody = {
  code?: unknown;
};

export function getApiErrorMessage(errorBody: unknown): string {
  if (!isApiErrorBody(errorBody) || typeof errorBody.code !== 'string') {
    return fallbackErrorMessage;
  }

  return apiErrorMessages[errorBody.code] ?? fallbackErrorMessage;
}

function isApiErrorBody(errorBody: unknown): errorBody is ApiErrorBody {
  return typeof errorBody === 'object' && errorBody !== null;
}

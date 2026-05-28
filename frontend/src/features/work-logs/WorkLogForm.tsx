'use client';

import { FormEvent, useState } from 'react';

import { CreateWorkLogRequest, WorkType } from './types';

type WorkLogFormProps = {
  workTypes: WorkType[];
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (input: CreateWorkLogRequest) => Promise<void>;
};

type WorkLogFormValues = {
  workDate: string;
  workTypeId: string;
  quantity: string;
  unit: string;
  executorName: string;
};

type WorkLogFormErrors = Partial<Record<keyof WorkLogFormValues, string>>;

const initialValues: WorkLogFormValues = {
  workDate: '',
  workTypeId: '',
  quantity: '',
  unit: '',
  executorName: ''
};

export function WorkLogForm({
  workTypes,
  isSubmitting,
  submitError,
  onSubmit
}: WorkLogFormProps) {
  const [values, setValues] = useState<WorkLogFormValues>(initialValues);
  const [errors, setErrors] = useState<WorkLogFormErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateForm(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      await onSubmit({
        workDate: values.workDate,
        workTypeId: Number(values.workTypeId),
        quantity: values.quantity,
        unit: values.unit,
        executorName: values.executorName
      });

      const selectedWorkType = workTypes.find(
        (workType) => String(workType.id) === values.workTypeId
      );

      // Keep work type and unit for faster repeated entries.
      setValues({
        ...initialValues,
        workTypeId: selectedWorkType ? String(selectedWorkType.id) : '',
        unit: selectedWorkType?.defaultUnit ?? ''
      });
    } catch {
      return;
    }
  }

  function handleWorkTypeChange(workTypeId: string) {
    const selectedWorkType = workTypes.find(
      (workType) => String(workType.id) === workTypeId
    );

    setValues((current) => ({
      ...current,
      workTypeId,
      unit: selectedWorkType?.defaultUnit ?? ''
    }));
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="section-heading">
        <h2>Добавить выполненные работы</h2>
      </div>

      {submitError ? (
        <p className="form-alert" role="alert">
          {submitError}
        </p>
      ) : null}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="workDate">Дата выполнения</label>
          <input
            id="workDate"
            type="date"
            value={values.workDate}
            aria-invalid={Boolean(errors.workDate)}
            aria-describedby={errors.workDate ? 'workDate-error' : undefined}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                workDate: event.target.value
              }))
            }
          />
          {errors.workDate ? (
            <span id="workDate-error" className="field-error">
              {errors.workDate}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="workTypeId">Вид работ</label>
          <select
            id="workTypeId"
            value={values.workTypeId}
            disabled={workTypes.length === 0}
            aria-invalid={Boolean(errors.workTypeId)}
            aria-describedby={errors.workTypeId ? 'workTypeId-error' : undefined}
            onChange={(event) => handleWorkTypeChange(event.target.value)}
          >
            <option value="">Выберите вид работ</option>
            {workTypes.map((workType) => (
              <option key={workType.id} value={workType.id}>
                {workType.name}
              </option>
            ))}
          </select>
          {errors.workTypeId ? (
            <span id="workTypeId-error" className="field-error">
              {errors.workTypeId}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="quantity">Объём</label>
          <input
            id="quantity"
            type="text"
            inputMode="decimal"
            value={values.quantity}
            placeholder="Например, 24,5"
            aria-invalid={Boolean(errors.quantity)}
            aria-describedby={errors.quantity ? 'quantity-error' : undefined}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                quantity: event.target.value
              }))
            }
          />
          {errors.quantity ? (
            <span id="quantity-error" className="field-error">
              {errors.quantity}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="unit">Единица</label>
          <input
            id="unit"
            type="text"
            value={values.unit}
            readOnly
            aria-invalid={Boolean(errors.unit)}
            aria-describedby={errors.unit ? 'unit-error' : undefined}
          />
          {errors.unit ? (
            <span id="unit-error" className="field-error">
              {errors.unit}
            </span>
          ) : null}
        </div>

        <div className="field field-wide">
          <label htmlFor="executorName">Исполнитель</label>
          <input
            id="executorName"
            type="text"
            value={values.executorName}
            placeholder="Бригада или работник"
            aria-invalid={Boolean(errors.executorName)}
            aria-describedby={
              errors.executorName ? 'executorName-error' : undefined
            }
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                executorName: event.target.value
              }))
            }
          />
          {errors.executorName ? (
            <span id="executorName-error" className="field-error">
              {errors.executorName}
            </span>
          ) : null}
        </div>
      </div>

      <button className="button button-primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Сохранение...' : 'Добавить запись'}
      </button>
    </form>
  );
}

function validateForm(values: WorkLogFormValues): WorkLogFormErrors {
  const errors: WorkLogFormErrors = {};

  if (!values.workDate) {
    errors.workDate = 'Укажите дату выполнения.';
  }

  if (!values.workTypeId) {
    errors.workTypeId = 'Выберите вид работ.';
  }

  if (!values.quantity.trim()) {
    errors.quantity = 'Укажите объём работ.';
  }

  if (!values.unit.trim()) {
    errors.unit = 'Укажите единицу измерения.';
  }

  if (!values.executorName.trim()) {
    errors.executorName = 'Укажите исполнителя.';
  }

  return errors;
}

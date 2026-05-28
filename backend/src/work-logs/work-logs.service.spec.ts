import { HttpException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { describe, expect, it, jest } from '@jest/globals';

import { PrismaService } from '../prisma/prisma.service';
import { WorkLogSort } from './dto/work-log-query.dto';
import { WorkLogsService } from './work-logs.service';

type WorkLogRecord = ReturnType<typeof createWorkLogRecord>;

type WorkLogFindManyArgs = {
  where?: {
    workDate?: {
      gte?: Date;
      lte?: Date;
    };
  };
  orderBy?: Array<Record<string, string>>;
};

type WorkLogCreateArgs = {
  data?: {
    quantity?: string;
    unit?: string;
  };
};

type PrismaWorkLogMock = {
  findMany: jest.Mock<(args: unknown) => Promise<WorkLogRecord[]>>;
  create: jest.Mock<(args: unknown) => Promise<WorkLogRecord>>;
  delete: jest.Mock<(args: unknown) => Promise<unknown>>;
};

function createService() {
  const workLog: PrismaWorkLogMock = {
    findMany: jest.fn() as PrismaWorkLogMock['findMany'],
    create: jest.fn() as PrismaWorkLogMock['create'],
    delete: jest.fn() as PrismaWorkLogMock['delete']
  };

  const prisma = {
    workLog
  } as unknown as PrismaService;

  return {
    service: new WorkLogsService(prisma),
    workLog
  };
}

function createWorkLogRecord() {
  return {
    id: 1,
    workDate: new Date('2026-05-27T00:00:00.000Z'),
    quantity: new Prisma.Decimal('10.5'),
    unit: 'м²',
    executorName: 'Бригада №1',
    createdAt: new Date('2026-05-27T10:00:00.000Z'),
    updatedAt: new Date('2026-05-27T10:00:00.000Z'),
    workType: {
      id: 1,
      name: 'Монтаж опалубки'
    }
  };
}

function createPrismaError(code: string): PrismaClientKnownRequestError {
  return new PrismaClientKnownRequestError('Prisma request failed', {
    code,
    clientVersion: '6.19.3'
  });
}

async function expectApiError(
  promise: Promise<unknown>,
  code: string
): Promise<void> {
  const error = await readRejectedError(promise);

  expect(error).toBeInstanceOf(HttpException);
  expect((error as HttpException).getResponse()).toMatchObject({
    code
  });
}

async function readRejectedError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected promise to reject');
}

describe('WorkLogsService', () => {
  it('creates a work log entry with normalized quantity', async () => {
    const { service, workLog } = createService();

    workLog.create.mockResolvedValue(createWorkLogRecord());

    const result = await service.create({
      workDate: '2026-05-27',
      workTypeId: 1,
      quantity: '10,50',
      unit: 'м²',
      executorName: 'Бригада №1'
    });

    const createArgs = workLog.create.mock.calls[0]?.[0] as WorkLogCreateArgs;

    expect(createArgs.data).toMatchObject({
      quantity: '10.50',
      unit: 'м²'
    });

    expect(result).toMatchObject({
      id: 1,
      workDate: '2026-05-27',
      quantity: '10.5',
      unit: 'м²',
      executorName: 'Бригада №1',
      workType: {
        id: 1,
        name: 'Монтаж опалубки'
      }
    });
  });

  it('rejects a work log entry when quantity is not positive', async () => {
    const { service, workLog } = createService();

    await expectApiError(
      service.create({
        workDate: '2026-05-27',
        workTypeId: 1,
        quantity: '0',
        unit: 'м²',
        executorName: 'Бригада №1'
      }),
      'INVALID_QUANTITY'
    );

    expect(workLog.create).not.toHaveBeenCalled();
  });

  it('rejects a work log entry when quantity has more than 2 decimal places', async () => {
    const { service, workLog } = createService();

    await expectApiError(
      service.create({
        workDate: '2026-05-27',
        workTypeId: 1,
        quantity: '20,000',
        unit: 'м²',
        executorName: 'Бригада №1'
      }),
      'INVALID_QUANTITY'
    );

    expect(workLog.create).not.toHaveBeenCalled();
  });

  it('rejects a work log entry when work date is not a real calendar date', async () => {
    const { service, workLog } = createService();

    await expectApiError(
      service.create({
        workDate: '2026-02-31',
        workTypeId: 1,
        quantity: '10',
        unit: 'м²',
        executorName: 'Бригада №1'
      }),
      'INVALID_DATE'
    );

    expect(workLog.create).not.toHaveBeenCalled();
  });

  it('rejects a date range when dateFrom is after dateTo', async () => {
    const { service, workLog } = createService();

    await expectApiError(
      service.findAll({
        dateFrom: '2026-05-31',
        dateTo: '2026-05-01',
        sort: WorkLogSort.Desc
      }),
      'INVALID_DATE_RANGE'
    );

    expect(workLog.findMany).not.toHaveBeenCalled();
  });

  it('returns work logs filtered and sorted by work date', async () => {
    const { service, workLog } = createService();

    workLog.findMany.mockResolvedValue([createWorkLogRecord()]);

    const result = await service.findAll({
      dateFrom: '2026-05-01',
      dateTo: '2026-05-31',
      sort: WorkLogSort.Asc
    });

    const findManyArgs = workLog.findMany.mock.calls[0]?.[0] as WorkLogFindManyArgs;

    expect(findManyArgs.orderBy).toEqual([{ workDate: 'asc' }, { id: 'asc' }]);
    expect(findManyArgs.where?.workDate?.gte).toBeInstanceOf(Date);
    expect(findManyArgs.where?.workDate?.lte).toBeInstanceOf(Date);
    expect(result.data).toHaveLength(1);
    expect(result.data[0]?.workDate).toBe('2026-05-27');
  });

  it('returns a safe error when selected work type does not exist', async () => {
    const { service, workLog } = createService();

    workLog.create.mockRejectedValue(createPrismaError('P2003'));

    await expectApiError(
      service.create({
        workDate: '2026-05-27',
        workTypeId: 999,
        quantity: '10',
        unit: 'м²',
        executorName: 'Бригада №1'
      }),
      'WORK_TYPE_NOT_FOUND'
    );
  });

  it('deletes an existing work log entry', async () => {
    const { service, workLog } = createService();

    workLog.delete.mockResolvedValue(createWorkLogRecord());

    await service.remove(1);

    expect(workLog.delete).toHaveBeenCalledWith({
      where: {
        id: 1
      }
    });
  });

  it('returns a safe error when deleting a missing work log entry', async () => {
    const { service, workLog } = createService();

    workLog.delete.mockRejectedValue(createPrismaError('P2025'));

    await expectApiError(service.remove(999), 'WORK_LOG_NOT_FOUND');
  });
});

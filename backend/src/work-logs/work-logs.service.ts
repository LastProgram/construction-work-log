import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

import {
  ApiErrorCode,
  createBadRequestApiError,
  createNotFoundApiError
} from '../common/api-error';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkLogDto } from './dto/create-work-log.dto';
import { WorkLogQueryDto, WorkLogSort } from './dto/work-log-query.dto';
import {
  mapWorkLogToResponse,
  WorkLogListResponse,
  WorkLogResponse,
  workLogSelect
} from './work-log.mapper';

@Injectable()
export class WorkLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: WorkLogQueryDto): Promise<WorkLogListResponse> {
    const sort = query.sort ?? WorkLogSort.Desc;
    const where = this.buildDateFilter(query);

    const entries = await this.prisma.workLog.findMany({
      where,
      orderBy: [
        {
          workDate: sort
        },
        {
          id: sort
        }
      ],
      select: workLogSelect
    });

    return {
      data: entries.map(mapWorkLogToResponse)
    };
  }

  async create(input: CreateWorkLogDto): Promise<WorkLogResponse> {
    const workDate = parseDateOnly(input.workDate);
    const quantity = normalizeQuantity(input.quantity);

    try {
      const entry = await this.prisma.workLog.create({
        data: {
          workDate,
          workTypeId: input.workTypeId,
          quantity,
          unit: input.unit,
          executorName: input.executorName
        },
        select: workLogSelect
      });

      return mapWorkLogToResponse(entry);
    } catch (error) {
      throw mapPrismaError(error);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.workLog.delete({
        where: {
          id
        }
      });
    } catch (error) {
      throw mapPrismaError(error);
    }
  }

  private buildDateFilter(query: WorkLogQueryDto): Prisma.WorkLogWhereInput {
    const workDate: Prisma.DateTimeFilter = {};

    if (query.dateFrom) {
      workDate.gte = parseDateOnly(query.dateFrom);
    }

    if (query.dateTo) {
      workDate.lte = parseDateOnly(query.dateTo);
    }

    if (workDate.gte && workDate.lte && workDate.gte > workDate.lte) {
      throw createBadRequestApiError(ApiErrorCode.InvalidDateRange);
    }

    if (!workDate.gte && !workDate.lte) {
      return {};
    }

    return {
      workDate
    };
  }
}

function parseDateOnly(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);

  // JS Date normalizes invalid calendar dates, so compare back to the input.
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw createBadRequestApiError(ApiErrorCode.InvalidDate);
  }

  return date;
}

function normalizeQuantity(value: string): string {
  const normalizedValue = value.trim().replace(',', '.');
  const quantityMatch = normalizedValue.match(/^(\d{1,8})(?:\.(\d{1,2}))?$/);

  if (!quantityMatch) {
    throw createBadRequestApiError(ApiErrorCode.InvalidQuantity);
  }

  const integerPart = quantityMatch[1].replace(/^0+(?=\d)/, '');
  const fractionPart = quantityMatch[2];

  const normalizedQuantity = fractionPart
    ? `${integerPart}.${fractionPart}`
    : integerPart;

  if (Number(normalizedQuantity) <= 0) {
    throw createBadRequestApiError(ApiErrorCode.InvalidQuantity);
  }

  return normalizedQuantity;
}

function mapPrismaError(error: unknown): Error {
  if (error instanceof PrismaClientKnownRequestError) {
    if (error.code === 'P2003') {
      return createBadRequestApiError(ApiErrorCode.WorkTypeNotFound);
    }

    if (error.code === 'P2025') {
      return createNotFoundApiError(ApiErrorCode.WorkLogNotFound);
    }

    return new InternalServerErrorException();
  }

  return error instanceof Error ? error : new InternalServerErrorException();
}

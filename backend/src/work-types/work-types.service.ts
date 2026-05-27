import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

type WorkTypeResponse = {
  id: number;
  name: string;
  defaultUnit: string;
};

type WorkTypeListResponse = {
  data: WorkTypeResponse[];
};

@Injectable()
export class WorkTypesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<WorkTypeListResponse> {
    const workTypes = await this.prisma.workType.findMany({
      orderBy: {
        name: 'asc'
      },
      select: {
        id: true,
        name: true,
        defaultUnit: true
      }
    });

    return {
      data: workTypes
    };
  }
}

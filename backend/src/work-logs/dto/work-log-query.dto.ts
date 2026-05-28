import { IsEnum, IsOptional, Matches } from 'class-validator';

export enum WorkLogSort {
  Asc = 'asc',
  Desc = 'desc'
}

export class WorkLogQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  dateFrom?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  dateTo?: string;

  @IsOptional()
  @IsEnum(WorkLogSort)
  sort?: WorkLogSort;
}

import { api } from './axios';
import { buildQuery } from './crud.service';
import { unwrapData } from './envelope';
import { ClinicEndpointEnum } from '@/enum/clinic.enum';
import type {
  IAmendClinicRecordDto,
  IClinicRecord,
  IClinicRecordDetails,
  IClinicRecordFilters,
  ICreateClinicRecordDto,
} from '@/interfaces';

export const clinicService = {
  templatesUrl: () => ClinicEndpointEnum.TEMPLATES,
  recordsUrl: (filters: IClinicRecordFilters = {}) => `${ClinicEndpointEnum.RECORDS}${buildQuery(filters)}`,
  recordUrl: (id: string) => `${ClinicEndpointEnum.RECORDS}/${id}`,

  create: async (dto: ICreateClinicRecordDto) =>
    unwrapData(
      (await api.post<IClinicRecord | { status: 'success'; data: IClinicRecord }>(ClinicEndpointEnum.RECORDS, dto))
        .data,
    ),

  amend: async (id: string, dto: IAmendClinicRecordDto) =>
    unwrapData(
      (
        await api.patch<IClinicRecordDetails | { status: 'success'; data: IClinicRecordDetails }>(
          `${ClinicEndpointEnum.RECORDS}/${id}`,
          dto,
        )
      ).data,
    ),
};

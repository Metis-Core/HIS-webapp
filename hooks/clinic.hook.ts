'use client';

import useSWR, { useSWRConfig } from 'swr';
import { ClinicEndpointEnum } from '@/enum/clinic.enum';
import { clinicService } from '@/helpers/clinic.service';
import { pageInfo } from '@/helpers/pagination';
import type {
  IAmendClinicRecordDto,
  IClinicRecord,
  IClinicRecordDetails,
  IClinicRecordFilters,
  IClinicTemplates,
  ICreateClinicRecordDto,
  IPagination,
} from '@/interfaces';

export function useClinicTemplates(enabled = true) {
  const { data } = useSWR<IClinicTemplates>(enabled ? clinicService.templatesUrl() : null, {
    revalidateOnFocus: false,
  });
  return data;
}

export function useClinicRecords(filters: IClinicRecordFilters, enabled = true) {
  const { mutate } = useSWRConfig();
  const key = enabled ? clinicService.recordsUrl(filters) : null;
  const { data, isLoading } = useSWR<IPagination<IClinicRecord>>(key);

  const refresh = () =>
    mutate(
      (k) =>
        typeof k === 'string' &&
        (k.startsWith(ClinicEndpointEnum.RECORDS) || k.startsWith('/invoices') || k.startsWith('/charges')),
    );

  const record = async (dto: ICreateClinicRecordDto) => {
    const created = await clinicService.create(dto);
    await refresh();
    return created;
  };

  const amend = async (id: string, dto: IAmendClinicRecordDto) => {
    const updated = await clinicService.amend(id, dto);
    await refresh();
    return updated;
  };

  return { records: data?.items ?? [], pagination: pageInfo(data, filters.limit), isLoading, record, amend };
}

/** One record with its earlier versions (newest first); null skips the request. */
export function useClinicRecord(id: string | null) {
  const { data, isLoading } = useSWR<IClinicRecordDetails>(id ? clinicService.recordUrl(id) : null);
  return { record: data, revisions: data?.revisions ?? [], isLoading };
}

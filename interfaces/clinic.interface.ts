import type { ClinicRecordKindEnum } from '@/enum/clinic.enum';
import type { IBaseEntity, IPageQuery } from './base.interface';
import type { ILabResultData, ILabResultFlags, ILabResultSchema } from './lab-result.interface';
import type { IPatient } from './patient.interface';
import type { IUser } from './user.interface';

export interface IVaccine {
  name: string;
  schedule: string;
  doses: string[];
  route: string;
  site: string;
  /** Set for private vaccines, which are billed from Services. */
  serviceCode?: string;
}

export interface IClinicTemplates {
  templates: Record<ClinicRecordKindEnum, ILabResultSchema>;
  vaccines: IVaccine[];
  national: string[];
}

export interface IClinicRecord extends IBaseEntity {
  patientId: string;
  visitId: string | null;
  kind: ClinicRecordKindEnum;
  data: ILabResultData;
  flags: ILabResultFlags | null;
  recordedById: string;
  recordedBy?: Pick<IUser, 'id' | 'username'>;
  patient?: IPatient;
  /** Set once the record has been changed; the earlier versions are its revisions. */
  amendedAt?: string | null;
  amendedById?: string | null;
  amendedBy?: Pick<IUser, 'id' | 'username'> | null;
}

/** The record as it was before one change, with who changed it and why. */
export interface IClinicRecordRevision extends IBaseEntity {
  recordId: string;
  data: ILabResultData;
  flags: ILabResultFlags | null;
  reason: string;
  editedById: string;
  editedBy?: Pick<IUser, 'id' | 'username'> | null;
}

export interface IClinicRecordDetails extends IClinicRecord {
  /** Newest first. */
  revisions: IClinicRecordRevision[];
}

export interface IAmendClinicRecordDto {
  data: ILabResultData;
  reason: string;
}

export interface ICreateClinicRecordDto {
  patientId: string;
  visitId?: string;
  kind: ClinicRecordKindEnum;
  data: ILabResultData;
}

export interface IClinicRecordFilters extends IPageQuery {
  patientId?: string;
  visitId?: string;
  kind?: ClinicRecordKindEnum;
  search?: string;
  from?: string;
  to?: string;
}

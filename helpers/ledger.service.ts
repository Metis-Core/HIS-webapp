import { api } from './axios';
import { buildQuery } from './crud.service';
import { unwrapData } from './envelope';
import { ChargeEndpointEnum, LedgerEndpointEnum, OrderEndpointEnum } from '@/enum';
import type {
  IAdjustChargePriceDto,
  ICloseDayDto,
  ICreateProcedureOrderDto,
  IDayClosing,
  IInvoiceDetails,
  IInvoiceFilters,
  IPaymentFilters,
  IPayment,
  IProcedureOrder,
  IProcedureOrderFilters,
  IRecordPaymentDto,
  IUpdateOrderStatusDto,
  IVisitCharge,
} from '@/interfaces';

/** Opens a PDF the API streams behind authentication in a new tab. */
export async function openPdf(path: string): Promise<void> {
  const { data } = await api.get<Blob>(path, { responseType: 'blob' });
  const url = URL.createObjectURL(data);
  window.open(url, '_blank', 'noopener');
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export const ledgerService = {
  invoicesUrl: (filters: IInvoiceFilters = {}) => `${LedgerEndpointEnum.INVOICES}${buildQuery(filters)}`,
  invoiceUrl: (id: string) => `${LedgerEndpointEnum.INVOICES}/${id}`,
  invoiceByVisitUrl: (visitId: string) => `${LedgerEndpointEnum.INVOICE_BY_VISIT}/${visitId}`,
  paymentsUrl: (filters: IPaymentFilters = {}) => `${LedgerEndpointEnum.PAYMENTS}${buildQuery(filters)}`,
  dayPreviewUrl: (date?: string) => `${LedgerEndpointEnum.DAY_CLOSINGS}/preview${buildQuery({ date })}`,
  dayClosingsUrl: (page = 1) => `${LedgerEndpointEnum.DAY_CLOSINGS}${buildQuery({ page })}`,

  invoicePdf: (id: string) => openPdf(`${LedgerEndpointEnum.INVOICES}/${id}/pdf`),
  receiptPdf: (paymentId: string) => openPdf(`${LedgerEndpointEnum.PAYMENTS}/${paymentId}/receipt`),

  record: async (dto: IRecordPaymentDto) =>
    unwrapData<IPayment>((await api.post(LedgerEndpointEnum.PAYMENTS, dto)).data),

  voidPayment: async (id: string, reason: string) =>
    unwrapData<IPayment>((await api.post(`${LedgerEndpointEnum.PAYMENTS}/${id}/void`, { reason })).data),

  closeDay: async (dto: ICloseDayDto) =>
    unwrapData<IDayClosing>((await api.post(LedgerEndpointEnum.DAY_CLOSINGS, dto)).data),

  adjustChargePrice: async (chargeId: string, dto: IAdjustChargePriceDto) =>
    unwrapData<IVisitCharge>((await api.patch(`${ChargeEndpointEnum.BASE}/${chargeId}/price`, dto)).data),

  reopenDay: async (date: string) => {
    await api.delete(`${LedgerEndpointEnum.DAY_CLOSINGS}/${date}`);
  },
};

export const ordersService = {
  listUrl: (filters: IProcedureOrderFilters = {}) => `${OrderEndpointEnum.BASE}${buildQuery(filters)}`,

  place: async (dto: ICreateProcedureOrderDto) =>
    unwrapData<IProcedureOrder>((await api.post(OrderEndpointEnum.BASE, dto)).data),

  advance: async (id: string, dto: IUpdateOrderStatusDto) =>
    unwrapData<IProcedureOrder>((await api.patch(`${OrderEndpointEnum.BASE}/${id}/status`, dto)).data),
};

export type { IInvoiceDetails };

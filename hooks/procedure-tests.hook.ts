'use client';

import { OrderEndpointEnum, ServiceEndpointEnum } from '@/enum';
import { procedureTestsService } from '@/helpers/procedure-tests.service';
import type { IProcedureTestFilters } from '@/interfaces';
import { keyStartsWith, useCrudList } from './use-crud-list';

export function useProcedureTests(filters: IProcedureTestFilters = {}) {
  const list = useCrudList(procedureTestsService, filters, {
    invalidates: keyStartsWith(OrderEndpointEnum.TESTS, ServiceEndpointEnum.PRICE_LIST),
  });
  return {
    tests: list.items,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    createTest: list.create,
    updateTest: list.update,
    removeTest: list.remove,
  };
}

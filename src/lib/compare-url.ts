import { hasAnySearchParam, type AppSearchParams } from '@/lib/search-params';

export const COMPARE_URL_PARAM_KEYS = [
  'a_type',
  'a_mau',
  'a_act',
  'a_d1',
  'a_d7',
  'a_d30',
  'a_arpu',
  'a_name',
  'b_type',
  'b_mau',
  'b_act',
  'b_d1',
  'b_d7',
  'b_d30',
  'b_arpu',
  'b_name',
] as const;

export function hasCompareUrlParams(params: AppSearchParams): boolean {
  return hasAnySearchParam(params, COMPARE_URL_PARAM_KEYS);
}

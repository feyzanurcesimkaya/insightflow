import type { RetentionRates } from './scenario';

export interface KPI {
  dau: number;
  mau: number;
  arpu: number;
  conversionRate: number;
  retentionRates: RetentionRates;
}

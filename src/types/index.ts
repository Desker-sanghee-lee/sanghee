export interface OrderRecord {
  company: string;
  brand: string;
  dealer: string;
  orderNumber: string;
  amount: number;
  orderDate: Date;
  province: string;
  city: string;
}

export interface DealerStat {
  name: string;
  count: number;
  totalAmount: number;
  averageAmount: number;
}

export interface SummaryStats {
  totalCount: number;
  totalAmount: number;
  averageAmount: number;
}

export interface DateRange {
  start: Date;
  end: Date;
}

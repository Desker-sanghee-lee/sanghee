import React, { createContext, useContext, useReducer } from 'react';
import type { OrderRecord, DateRange } from '../types';

interface OrderState {
  allRecords: OrderRecord[];
  filteredRecords: OrderRecord[];
  dateRange: DateRange | null;
  hasData: boolean;
}

type OrderAction =
  | { type: 'LOAD_RECORDS'; payload: OrderRecord[] }
  | { type: 'SET_FILTER'; payload: { filtered: OrderRecord[]; range: DateRange } };

const initialState: OrderState = {
  allRecords: [],
  filteredRecords: [],
  dateRange: null,
  hasData: false,
};

function computeFullDateRange(records: OrderRecord[]): DateRange {
  const dates = records.map((r) => r.orderDate.getTime());
  return {
    start: new Date(Math.min(...dates)),
    end: new Date(Math.max(...dates)),
  };
}

function orderReducer(state: OrderState, action: OrderAction): OrderState {
  switch (action.type) {
    case 'LOAD_RECORDS': {
      const records = action.payload;
      const dateRange =
        records.length > 0 ? computeFullDateRange(records) : null;
      return {
        allRecords: records,
        filteredRecords: records,
        dateRange,
        hasData: records.length > 0,
      };
    }
    case 'SET_FILTER': {
      return {
        ...state,
        filteredRecords: action.payload.filtered,
        dateRange: action.payload.range,
      };
    }
    default:
      return state;
  }
}

interface OrderStoreContextValue {
  state: OrderState;
  dispatch: React.Dispatch<OrderAction>;
}

const OrderStoreContext = createContext<OrderStoreContextValue | null>(null);

export function OrderStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(orderReducer, initialState);
  return (
    <OrderStoreContext.Provider value={{ state, dispatch }}>
      {children}
    </OrderStoreContext.Provider>
  );
}

export function useOrderStore(): OrderStoreContextValue {
  const ctx = useContext(OrderStoreContext);
  if (!ctx) {
    throw new Error('useOrderStore must be used within OrderStoreProvider');
  }
  return ctx;
}

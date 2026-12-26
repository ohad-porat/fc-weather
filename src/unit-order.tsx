import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { loadUnitOrder, saveUnitOrder, type UnitOrder } from './lib/storage';
import type { Dual } from './lib/units';

type Value = { order: UnitOrder; setOrder: (order: UnitOrder) => void };

const UnitOrderContext = createContext<Value>({ order: 'imperial', setOrder: () => {} });

export function UnitOrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<UnitOrder | null>(null);

  useEffect(() => {
    loadUnitOrder().then(setOrder);
  }, []);

  // Wait for the saved choice, so the units do not visibly swap places on launch.
  if (!order) return null;

  const change = (next: UnitOrder) => {
    setOrder(next);
    saveUnitOrder(next);
  };
  return <UnitOrderContext value={{ order, setOrder: change }}>{children}</UnitOrderContext>;
}

export const useUnitOrder = () => useContext(UnitOrderContext);

/** Returns a function that puts both formatted values in the order the user chose. */
export const useOrdered = () => {
  const { order } = useUnitOrder();
  return ({ imperial, metric }: Dual): [string, string] =>
    order === 'imperial' ? [imperial, metric] : [metric, imperial];
};

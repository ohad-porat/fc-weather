import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Forecast } from './weather';

export type Snapshot = { forecast: Forecast; place: string | null; fetchedAt: number };
export type UnitOrder = 'imperial' | 'metric';

// Change the version when Forecast changes shape, so old saved data is ignored.
const SNAPSHOT_KEY = 'snapshot:v1';
const UNIT_ORDER_KEY = 'unit-order';

export const loadSnapshot = async (): Promise<Snapshot | null> => {
  try {
    const saved = await AsyncStorage.getItem(SNAPSHOT_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const saveSnapshot = (snapshot: Snapshot) =>
  AsyncStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot)).catch(() => {});

export const loadUnitOrder = async (): Promise<UnitOrder> => {
  const saved = await AsyncStorage.getItem(UNIT_ORDER_KEY).catch(() => null);
  return saved === 'metric' ? 'metric' : 'imperial';
};

export const saveUnitOrder = (order: UnitOrder) =>
  AsyncStorage.setItem(UNIT_ORDER_KEY, order).catch(() => {});

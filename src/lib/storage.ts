import AsyncStorage from '@react-native-async-storage/async-storage';

/** Reads a saved value. Missing or unreadable data gives the fallback. */
export const load = async <T>(key: string, fallback: T): Promise<T> => {
  try {
    const saved = await AsyncStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch {
    return fallback;
  }
};

export const save = (key: string, value: unknown) =>
  AsyncStorage.setItem(key, JSON.stringify(value)).catch((error) =>
    console.warn(`Could not save ${key}`, error),
  );

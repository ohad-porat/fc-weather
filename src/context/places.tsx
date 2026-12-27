import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import type { City } from '../lib/cities';
import { load, save } from '../lib/storage';

/** A null selection means the phone's current location. */
type Places = { favorites: City[]; selected: City | null };

const KEY = 'places';

export const loadPlaces = () => load<Places>(KEY, { favorites: [], selected: null });

const PlacesContext = createContext<
  Places & { select: (city: City | null) => void; toggleFavorite: (city: City) => void }
>({ favorites: [], selected: null, select: () => {}, toggleFavorite: () => {} });

export function PlacesProvider({ children }: { children: ReactNode }) {
  const [places, setPlaces] = useState<Places | null>(null);

  useEffect(() => {
    loadPlaces().then(setPlaces);
  }, []);

  if (!places) return null;

  const change = (next: Places) => {
    setPlaces(next);
    save(KEY, next);
  };
  const { favorites } = places;

  return (
    <PlacesContext
      value={{
        ...places,
        select: (selected) => change({ ...places, selected }),
        toggleFavorite: (city) =>
          change({
            ...places,
            favorites: favorites.some(({ id }) => id === city.id)
              ? favorites.filter(({ id }) => id !== city.id)
              : [...favorites, city],
          }),
      }}
    >
      {children}
    </PlacesContext>
  );
}

export const usePlaces = () => useContext(PlacesContext);

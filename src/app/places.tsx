import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePlaces } from '../context/places';
import { type City, searchCities } from '../lib/cities';
import { colors } from '../theme';

const MIN_LETTERS = 2;
const TYPING_PAUSE_MS = 300;

type Search = { query: string; cities: City[]; failed: boolean };

export default function Places() {
  const [text, setText] = useState('');
  const [search, setSearch] = useState<Search | null>(null);
  const { favorites, selected, select, toggleFavorite } = usePlaces();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const query = text.trim();
  const searching = query.length >= MIN_LETTERS;

  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const cities = await searchCities(query, controller.signal);
        if (!controller.signal.aborted) setSearch({ query, cities, failed: false });
      } catch {
        if (!controller.signal.aborted) setSearch({ query, cities: [], failed: true });
      }
    }, TYPING_PAUSE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searching]);

  const open = (city: City | null) => {
    select(city);
    router.back();
  };

  const status = () => {
    if (!searching) return favorites.length ? null : 'Search for a city, then tap its star to keep it here.';
    if (search?.query !== query) return 'Searching…';
    if (search.failed) return "Couldn't search. Check your connection.";
    return search.cities.length ? null : `No places found for "${query}".`;
  };
  const message = status();

  return (
    <View style={styles.page}>
      <View style={styles.search}>
        <MaterialCommunityIcons name="magnify" size={22} color={colors.muted} />
        <TextInput
          accessibilityLabel="Search for a city"
          autoCorrect={false}
          onChangeText={setText}
          placeholder="Search for a city"
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={styles.input}
          value={text}
        />
        {text !== '' && (
          <Pressable
            accessibilityLabel="Clear search"
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => setText('')}
          >
            <MaterialCommunityIcons name="close" size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
      <FlatList
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        data={searching ? (search?.cities ?? []) : favorites}
        keyExtractor={(city) => String(city.id)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          searching ? undefined : (
            <PlaceRow
              icon="crosshairs-gps"
              name="Current location"
              selected={selected === null}
              onPress={() => open(null)}
            />
          )
        }
        ListFooterComponent={message ? <Text style={styles.message}>{message}</Text> : undefined}
        renderItem={({ item: city }) => (
          <PlaceRow
            name={city.name}
            area={city.area}
            selected={selected?.id === city.id}
            onPress={() => open(city)}
            favorite={favorites.some(({ id }) => id === city.id)}
            onToggleFavorite={() => toggleFavorite(city)}
          />
        )}
      />
    </View>
  );
}

type RowProps = {
  icon?: 'crosshairs-gps';
  name: string;
  area?: string;
  selected: boolean;
  onPress: () => void;
  favorite?: boolean;
  onToggleFavorite?: () => void;
};

function PlaceRow({ icon, name, area, selected, onPress, favorite, onToggleFavorite }: RowProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onPress}
        style={styles.place}
      >
        {icon && <MaterialCommunityIcons name={icon} size={22} color={colors.navy} />}
        <View style={styles.names}>
          <Text style={[styles.name, selected && styles.selected]}>{name}</Text>
          {area ? <Text style={styles.area}>{area}</Text> : null}
        </View>
        {selected && <MaterialCommunityIcons name="check" size={20} color={colors.navy} />}
      </Pressable>
      {onToggleFavorite && (
        <Pressable
          accessibilityLabel={`${favorite ? 'Remove' : 'Add'} ${name} ${favorite ? 'from' : 'to'} favorites`}
          accessibilityRole="button"
          onPress={onToggleFavorite}
          style={styles.star}
        >
          <MaterialCommunityIcons
            name={favorite ? 'star' : 'star-outline'}
            size={26}
            color={favorite ? colors.gold : colors.muted}
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 20 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  input: { flex: 1, minHeight: 48, color: colors.navy, fontSize: 17 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  place: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8 },
  names: { flex: 1 },
  name: { color: colors.navy, fontSize: 17, fontWeight: '500' },
  selected: { fontWeight: '700' },
  area: { color: colors.muted, fontSize: 14, marginTop: 2 },
  star: { width: 48, height: 48, alignItems: 'flex-end', justifyContent: 'center' },
  message: { color: colors.muted, fontSize: 15, paddingVertical: 20 },
});

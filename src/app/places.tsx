import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '../components/themed-text';
import { usePlaces } from '../context/places';
import { type City, searchCities } from '../lib/cities';
import { themed, useTheme } from '../theme';

const MIN_LETTERS = 2;
const TYPING_PAUSE_MS = 300;

type Search = { query: string; cities: City[]; failed: boolean };

export default function Places() {
  const [text, setText] = useState('');
  const [search, setSearch] = useState<Search | null>(null);
  const { favorites, selected, select, toggleFavorite } = usePlaces();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const styles = useStyles();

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
    if (!searching)
      return favorites.length ? null : 'Search for a city, then tap its star to keep it here.';
    if (search?.query !== query) return 'Searching…';
    if (search.failed) return "Couldn't search. Check your connection.";
    return search.cities.length ? null : `No places found for "${query}".`;
  };
  const message = status();

  return (
    <View style={styles.page}>
      <View style={styles.search}>
        <MaterialCommunityIcons name="magnify" size={22} color={theme.muted} />
        <TextInput
          accessibilityLabel="Search for a city"
          autoCorrect={false}
          onChangeText={setText}
          placeholder="Search for a city"
          placeholderTextColor={theme.muted}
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
            <MaterialCommunityIcons name="close" size={20} color={theme.muted} />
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
        ListFooterComponent={
          message ? (
            <ThemedText muted style={styles.message}>
              {message}
            </ThemedText>
          ) : undefined
        }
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
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onPress}
        style={styles.place}
      >
        {icon && <MaterialCommunityIcons name={icon} size={22} color={theme.text} />}
        <View style={styles.names}>
          <ThemedText weight={selected ? 'bold' : 'regular'} size={17}>
            {name}
          </ThemedText>
          {area ? (
            <ThemedText muted size={14}>
              {area}
            </ThemedText>
          ) : null}
        </View>
        {selected && <MaterialCommunityIcons name="check" size={20} color={theme.text} />}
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
            color={favorite ? theme.sun : theme.muted}
          />
        </Pressable>
      )}
    </View>
  );
}

const useStyles = themed((theme) =>
  StyleSheet.create({
    page: { flex: 1, paddingHorizontal: 20 },
    search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 14,
      marginVertical: 12,
      borderWidth: 1,
      borderColor: theme.line,
      borderRadius: 12,
    },
    input: {
      flex: 1,
      minHeight: 48,
      color: theme.text,
      fontFamily: theme.fonts.regular,
      fontSize: 17,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: theme.line,
    },
    place: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 60,
      paddingVertical: 8,
    },
    names: { flex: 1 },
    star: { width: 48, height: 48, alignItems: 'flex-end', justifyContent: 'center' },
    message: { paddingVertical: 20 },
  }),
);

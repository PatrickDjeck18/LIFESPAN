import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Chip } from './Chip';

export interface CategoryChipsProps {
  categories: string[];
  selected: string;
  onSelect: (value: string) => void;
}

export function CategoryChips({ categories, selected, onSelect }: CategoryChipsProps) {
  return (
    <FlatList
      data={categories}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyExtractor={(item) => item}
      renderItem={({ item }) => (
        <Chip label={item} selected={selected === item} onPress={() => onSelect(item)} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  scroll: { marginTop: 12 },
  content: { flexDirection: 'row', gap: 8 },
});


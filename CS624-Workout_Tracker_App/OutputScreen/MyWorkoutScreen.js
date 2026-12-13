
import React, { useMemo, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';

const COLORS = {
  navy: '#19365A',
  blue: '#2563EB',
  teal: '#0F766E',
  green: '#15803D',
  amber: '#92400E',
  red: '#B91C1C',
  ink: '#0F172A',
  muted: '#475569',
  border: '#CBD5E1',
  background: '#F1F5F9',
  white: '#FFFFFF',
};

// Support existing TP02 workout dates and IDs.
function workoutTime(workout) {
  const date = String(workout.date ?? '');
  const id = String(workout.id ?? '');

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const parsed = Date.parse(`${date}T00:00:00`);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  const timestamp = /^(\d{13})-/.exec(id);

  if (timestamp) {
    return Number(timestamp[1]);
  }

  const parsed = Date.parse(date);

  return Number.isFinite(parsed) ? parsed : null;
}

// Reusable action button.
function ActionButton({
  title,
  onPress,
  color = COLORS.blue,
  style,
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        styles.button,
        { backgroundColor: color },
        style,
      ]}
    >
      <Text style={styles.buttonText}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

// Reusable filter and sorting button.
function Choice({ title, selected, onPress }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.choice,
        selected && styles.choiceSelected,
      ]}
    >
      <Text
        style={[
          styles.choiceText,
          selected && styles.choiceTextSelected,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export default function MyWorkoutScreen({
  navigation,
  workouts = [],
  deleteWorkout,
  toggleWorkoutCompletion,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  // Calculate workout summary.
  const total = workouts.length;

  const completed = workouts.filter(
    item => item.completed
  ).length;

  const pending = total - completed;

  const percent =
    total > 0 ? (completed / total) * 100 : 0;

  // Search, filter and sort workout history.
  const visibleWorkouts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return workouts
      .map((item, index) => ({
        item,
        index,
        time: workoutTime(item),
      }))
      .filter(({ item }) => {
        const matchesSearch = String(
          item.name ?? ''
        )
          .toLowerCase()
          .includes(query);

        const matchesStatus =
          filter === 'all' ||
          (filter === 'completed' &&
            item.completed) ||
          (filter === 'pending' &&
            !item.completed);

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (a.time === null && b.time !== null) {
          return 1;
        }

        if (b.time === null && a.time !== null) {
          return -1;
        }

        const difference =
          sort === 'newest'
            ? b.time - a.time
            : a.time - b.time;

        return difference || a.index - b.index;
      })
      .map(({ item }) => item);
  }, [workouts, search, filter, sort]);

  // Reset search, filters and sorting.
  function resetFilters() {
    setSearch('');
    setFilter('all');
    setSort('newest');
  }

  // Browser and mobile-compatible deletion.
  function confirmDelete(id) {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'Are you sure you want to delete this workout?'
      );

      if (confirmed) {
        deleteWorkout(id);
      }

      return;
    }

    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this workout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteWorkout(id),
        },
      ]
    );
  }

  // Dashboard and workout controls.
  const header = (
    <View>

      {/* Workout summary dashboard */}

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>
          WORKOUT TRACKER
        </Text>

        <Text style={styles.heading}>
          My Workouts
        </Text>

        <Text style={styles.subtitle}>
          Plan and track your daily exercises.
        </Text>

        <View style={styles.row}>
          {[
            ['Total', total],
            ['Completed', completed],
            ['Pending', pending],
          ].map(([label, value]) => (
            <View key={label} style={styles.stat}>
              <Text style={styles.statValue}>
                {value}
              </Text>

              <Text style={styles.statLabel}>
                {label}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.progressText}>
          Overall completion: {percent.toFixed(1)}%
        </Text>

        <View
          style={styles.progressTrack}
          accessible
          accessibilityLabel={
            `Overall completion ${percent.toFixed(1)} percent`
          }
        >
          <View
            style={[
              styles.progressFill,
              { width: `${percent}%` },
            ]}
          />
        </View>
      </View>

      {/* Navigation buttons */}

      <View style={styles.navigationButtons}>
        <ActionButton
          title="+ Add New Workout"
          onPress={() =>
            navigation.navigate('Add/Edit Workout')
          }
        />

        <ActionButton
          title="View My Progress"
          color={COLORS.teal}
          onPress={() =>
            navigation.navigate('My Progress')
          }
        />
      </View>

      {/* Workout history search */}

      <Text style={styles.sectionTitle}>
        Workout History
      </Text>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          accessibilityLabel="Search saved workouts"
          placeholder="Search exercise name..."
          placeholderTextColor={COLORS.muted}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => setSearch('')}
            style={styles.clearButton}
          >
            <Text style={styles.link}>
              Clear
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Status filters */}

      <Text style={styles.label}>
        Filter by Status
      </Text>

      <View style={styles.row}>
        <Choice
          title="All"
          selected={filter === 'all'}
          onPress={() => setFilter('all')}
        />

        <Choice
          title="Completed"
          selected={filter === 'completed'}
          onPress={() => setFilter('completed')}
        />

        <Choice
          title="Pending"
          selected={filter === 'pending'}
          onPress={() => setFilter('pending')}
        />
      </View>

      {/* Sorting options */}

      <Text style={styles.label}>
        Sort by Date
      </Text>

      <View style={styles.row}>
        <Choice
          title="Newest First"
          selected={sort === 'newest'}
          onPress={() => setSort('newest')}
        />

        <Choice
          title="Oldest First"
          selected={sort === 'oldest'}
          onPress={() => setSort('oldest')}
        />
      </View>

      {/* Search results summary */}

      <View style={styles.resultsRow}>
        <Text style={styles.detail}>
          Showing {visibleWorkouts.length} of {total} workouts
        </Text>

        <TouchableOpacity
          accessibilityRole="button"
          onPress={resetFilters}
          style={styles.clearButton}
        >
          <Text style={styles.link}>
            Reset Filters
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.pageContent}>
        <FlatList
          contentContainerStyle={styles.list}
          data={visibleWorkouts}
          keyExtractor={item => String(item.id)}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"

          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.sectionTitle}>
                {total === 0
                  ? 'No Workouts Yet'
                  : 'No Matching Workouts'}
              </Text>

              <Text style={styles.emptyText}>
                {total === 0
                  ? 'Add your first workout to start tracking your progress.'
                  : 'Try another search or reset your filters.'}
              </Text>

              {total > 0 && (
                <ActionButton
                  title="Reset Filters"
                  onPress={resetFilters}
                />
              )}
            </View>
          }

          renderItem={({ item }) => (
            <View style={styles.card}>

              {/* Exercise name and status */}

              <View style={styles.cardHeading}>
                <Text style={styles.exerciseName}>
                  {item.name}
                </Text>

                <View
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor: item.completed
                        ? '#DCFCE7'
                        : '#FEF3C7',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: item.completed
                          ? COLORS.green
                          : COLORS.amber,
                      },
                    ]}
                  >
                    {item.completed
                      ? 'Completed'
                      : 'Pending'}
                  </Text>
                </View>
              </View>

              {/* Workout details */}

              {item.category && (
                <Text style={styles.detail}>
                  Category: {item.category}
                </Text>
              )}

              {item.type !== 'duration' && (
                <Text style={styles.detail}>
                  {item.sets} sets · {item.reps} repetitions
                </Text>
              )}

              <Text style={styles.detail}>
                Duration: {item.duration} minutes
              </Text>

              <Text style={styles.detail}>
                Date: {item.date}
              </Text>

              {item.notes && (
                <Text style={styles.detail}>
                  Notes: {item.notes}
                </Text>
              )}

              {/* Completion status button */}

              <ActionButton
                title={
                  item.completed
                    ? 'Mark as Incomplete'
                    : 'Mark as Completed'
                }
                color={COLORS.teal}
                onPress={() =>
                  toggleWorkoutCompletion(item.id)
                }
              />

              {/* Edit and delete buttons */}

              <View style={styles.row}>
                <ActionButton
                  title="Edit Workout"
                  style={styles.flexButton}
                  onPress={() =>
                    navigation.navigate(
                      'Add/Edit Workout',
                      { workoutId: item.id }
                    )
                  }
                />

                <ActionButton
                  title="Delete Workout"
                  color={COLORS.red}
                  style={styles.flexButton}
                  onPress={() =>
                    confirmDelete(item.id)
                  }
                />
              </View>
            </View>
          )}
        />
      </View>
    </View>
  );
}

// Application styling.

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  pageContent: {
    flex: 1,
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
  },

  list: {
    padding: 16,
    paddingBottom: 32,
  },

  hero: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    padding: 22,
    marginBottom: 16,
  },

  eyebrow: {
    fontSize: 12,
    letterSpacing: 1,
    color: '#DBEAFE',
    fontWeight: '700',
  },

  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 6,
  },

  subtitle: {
    fontSize: 15,
    color: '#DBEAFE',
    marginTop: 4,
    marginBottom: 18,
  },

  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  stat: {
    flex: 1,
    minWidth: 75,
    paddingVertical: 15,
    paddingHorizontal: 6,
    backgroundColor: '#28486C',
    borderRadius: 10,
    alignItems: 'center',
  },

  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
  },

  statLabel: {
    fontSize: 13,
    color: '#E0ECFA',
    marginTop: 4,
  },

  progressText: {
    color: COLORS.white,
    marginTop: 18,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '600',
  },

  progressTrack: {
    height: 12,
    borderRadius: 8,
    backgroundColor: '#496582',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#86EFAC',
  },

  navigationButtons: {
    marginBottom: 8,
  },

  button: {
    minHeight: 46,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 10,
  },

  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
    textAlign: 'center',
  },

  flexButton: {
    flex: 1,
    minWidth: 115,
    marginBottom: 0,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.ink,
    marginVertical: 12,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink,
    marginTop: 14,
    marginBottom: 8,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },

  searchInput: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.ink,
  },

  clearButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },

  link: {
    color: COLORS.blue,
    fontSize: 14,
    fontWeight: '700',
  },

  choice: {
    flex: 1,
    minWidth: 85,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    padding: 8,
  },

  choiceSelected: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },

  choiceText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink,
    textAlign: 'center',
  },

  choiceTextSelected: {
    color: COLORS.white,
  },

  resultsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
  },

  cardHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },

  exerciseName: {
    flexShrink: 1,
    fontSize: 21,
    fontWeight: 'bold',
    color: COLORS.ink,
  },

  statusPill: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 14,
  },

  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },

  detail: {
    fontSize: 15,
    color: COLORS.muted,
    marginBottom: 8,
  },

  empty: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },

  emptyText: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 15,
    marginBottom: 14,
  },
});

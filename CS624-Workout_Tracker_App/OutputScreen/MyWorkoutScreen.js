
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

// Centralized workout filtering utilities.
import {
  getWorkoutSummary,
  filterWorkouts,
} from '../utils/workoutFilters';

// Application colors.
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
function Choice({
  title,
  selected,
  onPress,
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      activeOpacity={0.75}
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

// Reusable summary statistic.
function SummaryStat({
  label,
  value,
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

// Main My Workouts screen.
export default function MyWorkoutScreen({
  navigation,
  workouts = [],
  deleteWorkout,
  toggleWorkoutCompletion,
}) {
  // Search, filter and sorting state.
  const [search, setSearch] = useState('');

  const [filter, setFilter] =
    useState('all');

  const [sort, setSort] =
    useState('newest');

  // Calculate summary statistics using
  // the centralized utility module.
  const {
    total,
    completed,
    pending,
    percent,
  } = useMemo(
    () => getWorkoutSummary(workouts),
    [workouts]
  );

  // Search, filter and sort workouts using
  // the centralized utility module.
  const visibleWorkouts = useMemo(
    () =>
      filterWorkouts(workouts, {
        search,
        status: filter,
        sort,
      }),
    [workouts, search, filter, sort]
  );

  // Determine whether filters are active.
  const hasActiveFilters =
    search.trim() !== '' ||
    filter !== 'all' ||
    sort !== 'newest';

  // Reset all search and filter settings.
  function resetFilters() {
    setSearch('');
    setFilter('all');
    setSort('newest');
  }

  // Browser and mobile-compatible deletion.
  function confirmDelete(workout) {
    const message =
      `Are you sure you want to delete "${workout.name}"?`;

    if (
      Platform.OS === 'web' &&
      typeof window !== 'undefined'
    ) {
      const confirmed =
        window.confirm(message);

      if (confirmed) {
        deleteWorkout(workout.id);
      }

      return;
    }

    Alert.alert(
      'Delete Workout',
      message,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            deleteWorkout(workout.id),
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
          Plan, organize and track your daily exercises.
        </Text>

        <View style={styles.row}>

          <SummaryStat
            label="Total"
            value={total}
          />

          <SummaryStat
            label="Completed"
            value={completed}
          />

          <SummaryStat
            label="Pending"
            value={pending}
          />

        </View>

        <View style={styles.progressHeading}>

          <Text style={styles.progressText}>
            Overall Completion
          </Text>

          <Text style={styles.progressPercentage}>
            {percent.toFixed(1)}%
          </Text>

        </View>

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
              {
                width: `${Math.min(100, percent)}%`,
              },
            ]}
          />
        </View>

        <Text style={styles.progressDescription}>
          {completed} of {total} workouts completed
        </Text>

      </View>

      {/* Main navigation buttons */}

      <View style={styles.navigationButtons}>

        <ActionButton
          title="+ Add New Workout"
          onPress={() =>
            navigation.navigate(
              'Add/Edit Workout'
            )
          }
        />

        <ActionButton
          title="View My Progress"
          color={COLORS.teal}
          onPress={() =>
            navigation.navigate(
              'My Progress'
            )
          }
        />

      </View>

      {/* Search and filter section */}

      <View style={styles.filterCard}>

        <Text style={styles.sectionTitle}>
          Workout History
        </Text>

        <Text style={styles.helper}>
          Search your saved workouts and organize
          them by status or date.
        </Text>

        {/* Search workout history */}

        <Text style={styles.label}>
          Search Workouts
        </Text>

        <View style={styles.searchBox}>

          <TextInput
            style={styles.searchInput}
            accessibilityLabel="Search saved workouts"
            placeholder="Search name, category or notes..."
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

        {/* Completion status filters */}

        <Text style={styles.label}>
          Filter by Status
        </Text>

        <View style={styles.row}>

          <Choice
            title={`All (${total})`}
            selected={filter === 'all'}
            onPress={() =>
              setFilter('all')
            }
          />

          <Choice
            title={`Completed (${completed})`}
            selected={
              filter === 'completed'
            }
            onPress={() =>
              setFilter('completed')
            }
          />

          <Choice
            title={`Pending (${pending})`}
            selected={
              filter === 'pending'
            }
            onPress={() =>
              setFilter('pending')
            }
          />

        </View>

        {/* Date sorting */}

        <Text style={styles.label}>
          Sort by Date
        </Text>

        <View style={styles.row}>

          <Choice
            title="Newest First"
            selected={sort === 'newest'}
            onPress={() =>
              setSort('newest')
            }
          />

          <Choice
            title="Oldest First"
            selected={sort === 'oldest'}
            onPress={() =>
              setSort('oldest')
            }
          />

        </View>

        {/* Search result summary */}

        <View style={styles.resultsRow}>

          <Text style={styles.resultsText}>
            Showing {visibleWorkouts.length} of
            {' '}
            {total} workouts
          </Text>

          {hasActiveFilters && (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={resetFilters}
              style={styles.clearButton}
            >
              <Text style={styles.link}>
                Reset Filters
              </Text>
            </TouchableOpacity>
          )}

        </View>

      </View>

    </View>
  );

  // Display an individual workout.
  function renderWorkout({ item }) {
    const isCompleted =
      item.completed === true;

    const durationOnly =
      item.type === 'duration';

    return (
      <View style={styles.card}>

        {/* Workout name and completion status */}

        <View style={styles.cardHeading}>

          <Text style={styles.exerciseName}>
            {item.name}
          </Text>

          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: isCompleted
                  ? '#DCFCE7'
                  : '#FEF3C7',
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: isCompleted
                    ? COLORS.green
                    : COLORS.amber,
                },
              ]}
            >
              {isCompleted
                ? 'Completed'
                : 'Pending'}
            </Text>
          </View>

        </View>

        {/* Workout category and exercise type */}

        <View style={styles.tagRow}>

          {Boolean(item.category) && (
            <View style={styles.categoryTag}>
              <Text style={styles.categoryText}>
                {item.category}
              </Text>
            </View>
          )}

          <View style={styles.typeTag}>
            <Text style={styles.typeText}>
              {durationOnly
                ? 'Duration-based'
                : 'Repetition-based'}
            </Text>
          </View>

        </View>

        {/* Workout numerical details */}

        <View style={styles.detailGrid}>

          {!durationOnly && (
            <>
              <View style={styles.detailBox}>

                <Text style={styles.detailValue}>
                  {item.sets}
                </Text>

                <Text style={styles.detailLabel}>
                  Sets
                </Text>

              </View>

              <View style={styles.detailBox}>

                <Text style={styles.detailValue}>
                  {item.reps}
                </Text>

                <Text style={styles.detailLabel}>
                  Repetitions
                </Text>

              </View>
            </>
          )}

          <View style={styles.detailBox}>

            <Text style={styles.detailValue}>
              {item.duration}
            </Text>

            <Text style={styles.detailLabel}>
              Minutes
            </Text>

          </View>

        </View>

        {/* Workout date */}

        <Text style={styles.detail}>
          Workout Date: {item.date}
        </Text>

        {/* Optional workout notes */}

        {Boolean(item.notes) && (
          <View style={styles.notesBox}>

            <Text style={styles.notesTitle}>
              Workout Notes
            </Text>

            <Text style={styles.notesText}>
              {item.notes}
            </Text>

          </View>
        )}

        {/* Completion status button */}

        <ActionButton
          title={
            isCompleted
              ? 'Mark as Incomplete'
              : 'Mark as Completed'
          }
          color={
            isCompleted
              ? COLORS.teal
              : COLORS.green
          }
          onPress={() =>
            toggleWorkoutCompletion(item.id)
          }
        />

        {/* Edit and delete actions */}

        <View style={styles.row}>

          <ActionButton
            title="Edit Workout"
            style={styles.flexButton}
            onPress={() =>
              navigation.navigate(
                'Add/Edit Workout',
                {
                  workoutId: item.id,
                }
              )
            }
          />

          <ActionButton
            title="Delete Workout"
            color={COLORS.red}
            style={styles.flexButton}
            onPress={() =>
              confirmDelete(item)
            }
          />

        </View>

      </View>
    );
  }

  // Empty workout history or search result.
  const emptyComponent = (
    <View style={styles.empty}>

      <Text style={styles.emptyTitle}>
        {total === 0
          ? 'No Workouts Yet'
          : 'No Matching Workouts'}
      </Text>

      <Text style={styles.emptyText}>
        {total === 0
          ? 'Add your first workout to start tracking your fitness progress.'
          : 'Try another exercise name, category or note, or reset your filters.'}
      </Text>

      {total === 0 ? (
        <ActionButton
          title="+ Add Your First Workout"
          onPress={() =>
            navigation.navigate(
              'Add/Edit Workout'
            )
          }
        />
      ) : (
        <ActionButton
          title="Reset Filters"
          onPress={resetFilters}
        />
      )}

    </View>
  );

  // Main application interface.
  return (
    <View style={styles.container}>

      <View style={styles.pageContent}>

        <FlatList
          contentContainerStyle={styles.list}
          data={visibleWorkouts}
          keyExtractor={item => String(item.id)}
          ListHeaderComponent={header}
          ListEmptyComponent={emptyComponent}
          renderItem={renderWorkout}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={
            <View style={styles.footer}>

              <Text style={styles.footerText}>
                Your workout information is saved
                locally in your browser or device.
              </Text>

              <Text style={styles.versionText}>
                CS624 Software Engineering | Workout Tracker
              </Text>

            </View>
          }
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
    padding: 24,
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
    marginTop: 5,
    marginBottom: 20,
    lineHeight: 22,
  },

  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  stat: {
    flex: 1,
    minWidth: 75,
    paddingVertical: 18,
    paddingHorizontal: 6,
    backgroundColor: '#28486C',
    borderRadius: 10,
    alignItems: 'center',
  },

  statValue: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.white,
  },

  statLabel: {
    fontSize: 13,
    color: '#E0ECFA',
    marginTop: 5,
    textAlign: 'center',
  },

  progressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },

  progressText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
  },

  progressPercentage: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#86EFAC',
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

  progressDescription: {
    fontSize: 12,
    color: '#DBEAFE',
    marginTop: 8,
  },

  navigationButtons: {
    marginBottom: 6,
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

  filterCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.ink,
    marginBottom: 8,
  },

  helper: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 20,
    marginBottom: 8,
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
    minWidth: 0,
    minHeight: 48,
    paddingHorizontal: 14,
    fontSize: 15,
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
    fontSize: 13,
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
    minHeight: 44,
    marginTop: 12,
  },

  resultsText: {
    fontSize: 13,
    color: COLORS.muted,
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
    fontSize: 22,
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

  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },

  categoryTag: {
    backgroundColor: '#DBEAFE',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },

  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.navy,
  },

  typeTag: {
    backgroundColor: '#E2E8F0',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },

  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
  },

  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },

  detailBox: {
    flex: 1,
    minWidth: 75,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },

  detailValue: {
    fontSize: 23,
    fontWeight: 'bold',
    color: COLORS.blue,
  },

  detailLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
    textAlign: 'center',
  },

  detail: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: 14,
  },

  notesBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
  },

  notesTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 5,
  },

  notesText: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 21,
  },

  empty: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 28,
    alignItems: 'center',
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: COLORS.ink,
    marginBottom: 10,
    textAlign: 'center',
  },

  emptyText: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },

  footer: {
    paddingTop: 10,
    paddingBottom: 16,
    alignItems: 'center',
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },

  versionText: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
  },
});

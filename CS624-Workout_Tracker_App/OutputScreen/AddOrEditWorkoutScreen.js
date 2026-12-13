
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  StyleSheet,
} from 'react-native';

import {
  searchExercises,
  exerciseCategories,
  findExerciseByName,
} from '../Data/Exercise';

const COLORS = {
  navy: '#19365A',
  blue: '#2563EB',
  teal: '#0F766E',
  green: '#15803D',
  red: '#B91C1C',
  text: '#0F172A',
  muted: '#64748B',
  border: '#CBD5E1',
  background: '#F1F5F9',
  white: '#FFFFFF',
};

// Convert a Date into a local YYYY-MM-DD value.
function formatLocalDate(date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Validate a date without allowing invalid
// dates such as February 31.
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00`
  );

  return (
    Number.isFinite(date.getTime()) &&
    formatLocalDate(date) === value
  );
}

// Support older TP02 workout dates.
function getInitialDate(workout) {
  if (!workout) {
    return formatLocalDate(new Date());
  }

  const value = String(workout.date ?? '');

  if (isValidDate(value)) {
    return value;
  }

  const timestamp = /^(\d{13})-/.exec(
    String(workout.id ?? '')
  );

  if (timestamp) {
    const date = new Date(
      Number(timestamp[1])
    );

    if (Number.isFinite(date.getTime())) {
      return formatLocalDate(date);
    }
  }

  const parsed = new Date(value);

  if (Number.isFinite(parsed.getTime())) {
    return formatLocalDate(parsed);
  }

  return '';
}

// Reusable selection button.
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
      style={[
        styles.choice,
        selected && styles.selectedChoice,
      ]}
    >
      <Text
        style={[
          styles.choiceText,
          selected && styles.selectedText,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

// Web-compatible date input.
function WorkoutDateInput({
  value,
  onChange,
}) {
  if (Platform.OS === 'web') {
    return React.createElement('input', {
      type: 'date',
      value: value,
      'aria-label': 'Workout date',
      onChange: event =>
        onChange(event.target.value),
      style: {
        width: '100%',
        minHeight: 48,
        boxSizing: 'border-box',
        padding: '12px',
        border: '1px solid #CBD5E1',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        color: '#0F172A',
        fontSize: 16,
        fontFamily: 'inherit',
      },
    });
  }

  return (
    <TextInput
      style={styles.input}
      accessibilityLabel="Workout date"
      placeholder="YYYY-MM-DD"
      value={value}
      onChangeText={onChange}
    />
  );
}

// Keep the existing navigation and workout props.
export default function AddOrEditWorkoutScreen({
  route,
  navigation,
  workouts = [],
  addWorkout,
  updateWorkout,
}) {
  const workoutId = route.params?.workoutId;

  const existingWorkout = workouts.find(
    workout => workout.id === workoutId
  );

  // Reset the form when switching between records.
  return (
    <WorkoutForm
      key={String(workoutId ?? 'new')}
      existingWorkout={existingWorkout}
      missingWorkout={
        workoutId != null && !existingWorkout
      }
      navigation={navigation}
      addWorkout={addWorkout}
      updateWorkout={updateWorkout}
    />
  );
}

function WorkoutForm({
  existingWorkout,
  missingWorkout,
  navigation,
  addWorkout,
  updateWorkout,
}) {
  const initialExercise =
    findExerciseByName(existingWorkout?.name);

  const [exerciseName, setExerciseName] =
    useState(existingWorkout?.name ?? '');

  const [category, setCategory] = useState(
    existingWorkout?.category ??
      initialExercise?.category ??
      'Strength'
  );

  // Preserve legacy repetition-based records.
  const [type, setType] = useState(
    existingWorkout?.type ?? 'reps'
  );

  const [sets, setSets] = useState(
    String(existingWorkout?.sets ?? '')
  );

  const [reps, setReps] = useState(
    String(existingWorkout?.reps ?? '')
  );

  const [duration, setDuration] = useState(
    String(existingWorkout?.duration ?? '')
  );

  const [date, setDate] = useState(
    getInitialDate(existingWorkout)
  );

  const [notes, setNotes] = useState(
    existingWorkout?.notes ?? ''
  );

  const [completed, setCompleted] = useState(
    existingWorkout?.completed === true
  );

  const [search, setSearch] = useState('');

  const [categoryFilter, setCategoryFilter] =
    useState('All');

  const [showLibrary, setShowLibrary] =
    useState(false);

  const [error, setError] = useState('');

  const results = searchExercises(
    search,
    categoryFilter
  );

  const durationOnly = type === 'duration';

  function selectExercise(exercise) {
    setExerciseName(exercise.name);
    setCategory(exercise.category);
    setType(exercise.type);
    setSearch('');
    setShowLibrary(false);
    setError('');
  }

  function changeExerciseName(value) {
    setExerciseName(value);

    const match = findExerciseByName(value);

    if (match) {
      setCategory(match.category);
      setType(match.type);
    }

    setError('');
  }

  function handleSave() {
    setError('');

    const name = exerciseName.trim();

    const numberOfSets = Number(sets);
    const numberOfReps = Number(reps);
    const durationMinutes = Number(duration);

    if (!name) {
      setError('Please enter an exercise name.');
      return;
    }

    if (
      !durationOnly &&
      (
        !sets.trim() ||
        !Number.isSafeInteger(numberOfSets) ||
        numberOfSets <= 0
      )
    ) {
      setError(
        'Sets must be a positive whole number.'
      );
      return;
    }

    if (
      !durationOnly &&
      (
        !reps.trim() ||
        !Number.isSafeInteger(numberOfReps) ||
        numberOfReps <= 0
      )
    ) {
      setError(
        'Repetitions must be a positive whole number.'
      );
      return;
    }

    if (
      !duration.trim() ||
      !Number.isFinite(durationMinutes) ||
      durationMinutes <= 0
    ) {
      setError(
        'Duration must be greater than zero.'
      );
      return;
    }

    if (!isValidDate(date)) {
      setError(
        'Please select a valid workout date.'
      );
      return;
    }

    if (
      completed &&
      date > formatLocalDate(new Date())
    ) {
      setError(
        'A future workout cannot be marked as completed.'
      );
      return;
    }

    const workout = {
      ...existingWorkout,

      id:
        existingWorkout?.id ??
        `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`,

      name,
      category,
      type,

      sets: durationOnly ? 0 : numberOfSets,

      reps: durationOnly ? 0 : numberOfReps,

      duration: durationMinutes,

      date,

      notes: notes.trim(),

      completed,
    };

    if (existingWorkout) {
      updateWorkout(workout);
    } else {
      addWorkout(workout);
    }

    navigation.goBack();
  }

  if (missingWorkout) {
    return (
      <View style={styles.missing}>
        <Text style={styles.errorText}>
          This workout could not be found.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.primaryText}>
            Go Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.page}>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>
            WORKOUT TRACKER
          </Text>

          <Text style={styles.heading}>
            {existingWorkout
              ? 'Edit Workout'
              : 'Add New Workout'}
          </Text>

          <Text style={styles.subtitle}>
            Plan and manage your fitness activities.
          </Text>
        </View>

        <View style={styles.card}>

          <Text style={styles.sectionTitle}>
            Exercise Library
          </Text>

          <TextInput
            style={styles.input}
            accessibilityLabel="Search exercise library"
            placeholder="Search exercises..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onFocus={() => setShowLibrary(true)}
            onChangeText={value => {
              setSearch(value);
              setShowLibrary(true);
            }}
          />

          <View style={styles.choiceRow}>
            {[
              'All',
              ...exerciseCategories,
            ].map(item => (
              <Choice
                key={item}
                title={item}
                selected={categoryFilter === item}
                onPress={() => {
                  setCategoryFilter(item);
                  setShowLibrary(true);
                }}
              />
            ))}
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            onPress={() =>
              setShowLibrary(value => !value)
            }
            style={styles.libraryToggle}
          >
            <Text style={styles.link}>
              {showLibrary
                ? 'Hide Exercise Library'
                : 'Browse Exercise Library'}
            </Text>
          </TouchableOpacity>

          {showLibrary && (
            <View style={styles.library}>

              <Text style={styles.helper}>
                {results.length} exercises found
              </Text>

              {results.length === 0 ? (
                <Text style={styles.helper}>
                  No matching exercises found.
                </Text>
              ) : (
                results.map(exercise => (
                  <TouchableOpacity
                    key={exercise.id}
                    accessibilityRole="button"
                    style={styles.exerciseItem}
                    onPress={() =>
                      selectExercise(exercise)
                    }
                  >
                    <Text style={styles.exerciseName}>
                      {exercise.name}
                    </Text>

                    <Text style={styles.helper}>
                      {exercise.category}
                      {' | '}
                      {exercise.type === 'duration'
                        ? 'Duration-based'
                        : 'Repetition-based'}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

        </View>

        <View style={styles.card}>

          <Text style={styles.sectionTitle}>
            Workout Details
          </Text>

          <Text style={styles.label}>
            Exercise Name *
          </Text>

          <TextInput
            style={styles.input}
            accessibilityLabel="Exercise name"
            placeholder="Example: Push-ups"
            placeholderTextColor={COLORS.muted}
            value={exerciseName}
            onChangeText={changeExerciseName}
            maxLength={100}
          />

          <Text style={styles.label}>
            Workout Category
          </Text>

          <View style={styles.choiceRow}>
            {exerciseCategories.map(item => (
              <Choice
                key={item}
                title={item}
                selected={category === item}
                onPress={() => setCategory(item)}
              />
            ))}
          </View>

          <Text style={styles.label}>
            Exercise Type
          </Text>

          <View style={styles.choiceRow}>
            <Choice
              title="Repetition-based"
              selected={type === 'reps'}
              onPress={() => setType('reps')}
            />

            <Choice
              title="Duration-based"
              selected={type === 'duration'}
              onPress={() => setType('duration')}
            />
          </View>

          <Text style={styles.helper}>
            {durationOnly
              ? 'Track this activity using minutes.'
              : 'Track this activity using sets and repetitions.'}
          </Text>

          {!durationOnly && (
            <View style={styles.numericRow}>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Number of Sets *
                </Text>

                <TextInput
                  style={styles.input}
                  accessibilityLabel="Number of sets"
                  placeholder="Example: 3"
                  keyboardType="numeric"
                  value={sets}
                  onChangeText={setSets}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Repetitions *
                </Text>

                <TextInput
                  style={styles.input}
                  accessibilityLabel="Repetitions"
                  placeholder="Example: 12"
                  keyboardType="numeric"
                  value={reps}
                  onChangeText={setReps}
                />
              </View>

            </View>
          )}

          <Text style={styles.label}>
            Duration (Minutes) *
          </Text>

          <TextInput
            style={styles.input}
            accessibilityLabel="Workout duration"
            placeholder="Example: 30"
            keyboardType="numeric"
            value={duration}
            onChangeText={setDuration}
          />

          <Text style={styles.label}>
            Workout Date *
          </Text>

          <WorkoutDateInput
            value={date}
            onChange={setDate}
          />

          <Text style={styles.label}>
            Workout Notes (Optional)
          </Text>

          <TextInput
            style={[
              styles.input,
              styles.notesInput,
            ]}
            accessibilityLabel="Workout notes"
            placeholder="How did your workout go?"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            maxLength={500}
          />

          <Text style={styles.characterCount}>
            {notes.length}/500 characters
          </Text>

          <View style={styles.statusRow}>

            <View style={styles.statusDescription}>
              <Text style={styles.label}>
                Workout Completed
              </Text>

              <Text style={styles.helper}>
                {completed
                  ? 'This workout is completed.'
                  : 'This workout is pending.'}
              </Text>
            </View>

            <Switch
              accessibilityLabel="Workout completed"
              value={completed}
              onValueChange={setCompleted}
              trackColor={{
                false: '#CBD5E1',
                true: '#86EFAC',
              }}
              thumbColor={
                completed
                  ? COLORS.green
                  : '#64748B'
              }
            />

          </View>

        </View>

        {error !== '' && (
          <View
            style={styles.errorBox}
            accessibilityLiveRegion="polite"
          >
            <Text style={styles.errorText}>
              {error}
            </Text>
          </View>
        )}

        <TouchableOpacity
          accessibilityRole="button"
          style={styles.primaryButton}
          onPress={handleSave}
        >
          <Text style={styles.primaryText}>
            {existingWorkout
              ? 'Update Workout'
              : 'Save Workout'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>
            Cancel
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Your workout information is stored locally
          on this device or browser.
        </Text>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 16,
    paddingBottom: 40,
  },

  page: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },

  hero: {
    backgroundColor: COLORS.navy,
    padding: 24,
    borderRadius: 14,
    marginBottom: 18,
  },

  eyebrow: {
    color: '#DBEAFE',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },

  heading: {
    fontSize: 29,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 7,
  },

  subtitle: {
    fontSize: 15,
    color: '#DBEAFE',
    marginTop: 6,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 18,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 15,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 8,
  },

  input: {
    minHeight: 48,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 8,
  },

  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },

  choice: {
    minHeight: 42,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.white,
  },

  selectedChoice: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },

  choiceText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },

  selectedText: {
    color: COLORS.white,
  },

  libraryToggle: {
    paddingVertical: 12,
  },

  link: {
    color: COLORS.blue,
    fontSize: 14,
    fontWeight: '700',
  },

  library: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
  },

  exerciseItem: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },

  exerciseName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },

  helper: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 5,
    marginBottom: 6,
  },

  numericRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  field: {
    flex: 1,
    minWidth: 120,
  },

  notesInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },

  characterCount: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: 'right',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },

  statusDescription: {
    flex: 1,
  },

  primaryButton: {
    backgroundColor: COLORS.blue,
    minHeight: 50,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  primaryText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },

  cancelText: {
    color: COLORS.text,
    fontWeight: '600',
    fontSize: 16,
  },

  errorBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 14,
    borderRadius: 8,
    marginBottom: 16,
  },

  errorText: {
    color: COLORS.red,
    fontSize: 15,
    fontWeight: '600',
  },

  missing: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 20,
  },

  footer: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 20,
  },
});

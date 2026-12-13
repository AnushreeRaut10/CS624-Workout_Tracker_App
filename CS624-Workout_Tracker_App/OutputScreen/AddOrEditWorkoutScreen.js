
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

// Exercise library imports.
import {
  searchExercises,
  exerciseCategories,
  findExerciseByName,
} from '../Data/Exercise';

// Centralized validation utilities.
import {
  getInitialDate,
  validateWorkoutForm,
  normalizeWorkoutInput,
} from '../utils/validation';

// Application colors.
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
      activeOpacity={0.75}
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

// Reusable web-compatible date input.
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

// Main Add/Edit Workout screen.
export default function AddOrEditWorkoutScreen({
  route,
  navigation,
  workouts = [],
  addWorkout,
  updateWorkout,
}) {
  const workoutId = route?.params?.workoutId;

  const existingWorkout = workouts.find(
    workout =>
      String(workout.id) === String(workoutId)
  );

  // Reset the form when switching records.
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

// Workout form component.
function WorkoutForm({
  existingWorkout,
  missingWorkout,
  navigation,
  addWorkout,
  updateWorkout,
}) {
  const initialExercise =
    findExerciseByName(existingWorkout?.name);

  // Exercise information.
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

  // Workout numerical information.
  const [sets, setSets] = useState(
    String(existingWorkout?.sets ?? '')
  );

  const [reps, setReps] = useState(
    String(existingWorkout?.reps ?? '')
  );

  const [duration, setDuration] = useState(
    String(existingWorkout?.duration ?? '')
  );

  // Date and notes.
  const [date, setDate] = useState(
    getInitialDate(existingWorkout)
  );

  const [notes, setNotes] = useState(
    existingWorkout?.notes ?? ''
  );

  // Workout completion status.
  const [completed, setCompleted] = useState(
    existingWorkout?.completed === true
  );

  // Exercise search and filtering.
  const [search, setSearch] = useState('');

  const [categoryFilter, setCategoryFilter] =
    useState('All');

  const [showLibrary, setShowLibrary] =
    useState(false);

  // Validation messages.
  const [error, setError] = useState('');

  const [fieldErrors, setFieldErrors] =
    useState({});

  // Retrieve matching exercise records.
  const results = searchExercises(
    search,
    categoryFilter
  );

  const durationOnly = type === 'duration';

  // Clear validation messages.
  function clearErrors() {
    setError('');
    setFieldErrors({});
  }

  // Select an exercise from the library.
  function selectExercise(exercise) {
    setExerciseName(exercise.name);
    setCategory(exercise.category);
    setType(exercise.type);
    setSearch('');
    setShowLibrary(false);

    clearErrors();
  }

  // Allow users to enter custom exercises.
  function changeExerciseName(value) {
    setExerciseName(value);

    const match = findExerciseByName(value);

    if (match) {
      setCategory(match.category);
      setType(match.type);
    }

    clearErrors();
  }

  // Save a new or updated workout.
  function handleSave() {
    clearErrors();

    // Collect the current workout form values.
    const formData = {
      name: exerciseName,
      category,
      type,
      sets,
      reps,
      duration,
      date,
      notes,
      completed,
    };

    // Use the centralized validation module.
    const validation =
      validateWorkoutForm(formData);

    if (!validation.valid) {
      setError(validation.firstError);
      setFieldErrors(validation.errors);
      return;
    }

    // Normalize numerical and text values.
    const normalized =
      normalizeWorkoutInput(formData);

    // Preserve existing record properties.
    const workout = {
      ...existingWorkout,

      ...normalized,

      id:
        existingWorkout?.id ??
        `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`,
    };

    // Create or update the workout record.
    if (existingWorkout) {
      updateWorkout(workout);
    } else {
      addWorkout(workout);
    }

    navigation.goBack();
  }

  // Handle a missing workout record.
  if (missingWorkout) {
    return (
      <View style={styles.missing}>
        <Text style={styles.errorTitle}>
          Workout Not Found
        </Text>

        <Text style={styles.errorText}>
          This workout could not be found.
        </Text>

        <TouchableOpacity
          accessibilityRole="button"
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

        {/* Application header */}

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

        {/* Exercise library */}

        <View style={styles.card}>

          <Text style={styles.sectionTitle}>
            Exercise Library
          </Text>

          <Text style={styles.helper}>
            Search available exercises or enter
            your own custom exercise below.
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
            autoCorrect={false}
          />

          {/* Exercise category filters */}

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
                  Try another search or enter
                  a custom exercise.
                </Text>
              ) : (
                results.map(exercise => (
                  <TouchableOpacity
                    key={exercise.id}
                    accessibilityRole="button"
                    style={[
                      styles.exerciseItem,
                      exerciseName === exercise.name &&
                        styles.selectedExerciseItem,
                    ]}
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

        {/* Workout information form */}

        <View style={styles.card}>

          <Text style={styles.sectionTitle}>
            Workout Details
          </Text>

          {/* Exercise name */}

          <Text style={styles.label}>
            Exercise Name *
          </Text>

          <TextInput
            style={[
              styles.input,
              fieldErrors.name &&
                styles.invalidInput,
            ]}
            accessibilityLabel="Exercise name"
            placeholder="Example: Push-ups"
            placeholderTextColor={COLORS.muted}
            value={exerciseName}
            onChangeText={changeExerciseName}
            maxLength={100}
          />

          {fieldErrors.name && (
            <Text style={styles.fieldError}>
              {fieldErrors.name}
            </Text>
          )}

          {/* Workout category */}

          <Text style={styles.label}>
            Workout Category
          </Text>

          <View style={styles.choiceRow}>
            {exerciseCategories.map(item => (
              <Choice
                key={item}
                title={item}
                selected={category === item}
                onPress={() => {
                  setCategory(item);
                  clearErrors();
                }}
              />
            ))}
          </View>

          {fieldErrors.category && (
            <Text style={styles.fieldError}>
              {fieldErrors.category}
            </Text>
          )}

          {/* Workout type */}

          <Text style={styles.label}>
            Exercise Type
          </Text>

          <View style={styles.choiceRow}>

            <Choice
              title="Repetition-based"
              selected={type === 'reps'}
              onPress={() => {
                setType('reps');
                clearErrors();
              }}
            />

            <Choice
              title="Duration-based"
              selected={type === 'duration'}
              onPress={() => {
                setType('duration');
                clearErrors();
              }}
            />

          </View>

          {fieldErrors.type && (
            <Text style={styles.fieldError}>
              {fieldErrors.type}
            </Text>
          )}

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              {durationOnly
                ? 'Duration-based exercises are tracked using minutes. Sets and repetitions are not required.'
                : 'Repetition-based exercises are tracked using sets, repetitions and workout duration.'}
            </Text>
          </View>

          {/* Repetition-based exercise fields */}

          {!durationOnly && (
            <View style={styles.numericRow}>

              <View style={styles.field}>

                <Text style={styles.label}>
                  Number of Sets *
                </Text>

                <TextInput
                  style={[
                    styles.input,
                    fieldErrors.sets &&
                      styles.invalidInput,
                  ]}
                  accessibilityLabel="Number of sets"
                  placeholder="Example: 3"
                  placeholderTextColor={COLORS.muted}
                  keyboardType="numeric"
                  value={sets}
                  onChangeText={value => {
                    setSets(value);
                    clearErrors();
                  }}
                />

                {fieldErrors.sets && (
                  <Text style={styles.fieldError}>
                    {fieldErrors.sets}
                  </Text>
                )}

              </View>

              <View style={styles.field}>

                <Text style={styles.label}>
                  Repetitions *
                </Text>

                <TextInput
                  style={[
                    styles.input,
                    fieldErrors.reps &&
                      styles.invalidInput,
                  ]}
                  accessibilityLabel="Repetitions"
                  placeholder="Example: 12"
                  placeholderTextColor={COLORS.muted}
                  keyboardType="numeric"
                  value={reps}
                  onChangeText={value => {
                    setReps(value);
                    clearErrors();
                  }}
                />

                {fieldErrors.reps && (
                  <Text style={styles.fieldError}>
                    {fieldErrors.reps}
                  </Text>
                )}

              </View>

            </View>
          )}

          {/* Workout duration */}

          <Text style={styles.label}>
            Duration (Minutes) *
          </Text>

          <TextInput
            style={[
              styles.input,
              fieldErrors.duration &&
                styles.invalidInput,
            ]}
            accessibilityLabel="Workout duration"
            placeholder="Example: 30"
            placeholderTextColor={COLORS.muted}
            keyboardType="numeric"
            value={duration}
            onChangeText={value => {
              setDuration(value);
              clearErrors();
            }}
          />

          {fieldErrors.duration && (
            <Text style={styles.fieldError}>
              {fieldErrors.duration}
            </Text>
          )}

          {/* Workout date */}

          <Text style={styles.label}>
            Workout Date *
          </Text>

          <WorkoutDateInput
            value={date}
            onChange={value => {
              setDate(value);
              clearErrors();
            }}
          />

          {fieldErrors.date && (
            <Text style={styles.fieldError}>
              {fieldErrors.date}
            </Text>
          )}

          {/* Workout notes */}

          <Text style={styles.label}>
            Workout Notes (Optional)
          </Text>

          <TextInput
            style={[
              styles.input,
              styles.notesInput,
              fieldErrors.notes &&
                styles.invalidInput,
            ]}
            accessibilityLabel="Workout notes"
            placeholder="How did your workout go?"
            placeholderTextColor={COLORS.muted}
            value={notes}
            onChangeText={value => {
              setNotes(value);
              clearErrors();
            }}
            multiline
            numberOfLines={4}
            maxLength={500}
          />

          <Text style={styles.characterCount}>
            {notes.length}/500 characters
          </Text>

          {fieldErrors.notes && (
            <Text style={styles.fieldError}>
              {fieldErrors.notes}
            </Text>
          )}

          {/* Workout completion status */}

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
              onValueChange={value => {
                setCompleted(value);
                clearErrors();
              }}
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

          {fieldErrors.completed && (
            <Text style={styles.fieldError}>
              {fieldErrors.completed}
            </Text>
          )}

          {/* Required fields information */}

          <Text style={styles.requiredText}>
            * Required fields
          </Text>

        </View>

        {/* Validation error summary */}

        {error !== '' && (
          <View
            style={styles.errorBox}
            accessibilityLiveRegion="polite"
          >
            <Text style={styles.errorTitle}>
              Please Correct the Following
            </Text>

            {Object.values(fieldErrors).map(
              (message, index) => (
                <Text
                  key={index}
                  style={styles.errorText}
                >
                  {'• '}{message}
                </Text>
              )
            )}

          </View>
        )}

        {/* Save and update button */}

        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.8}
          style={styles.primaryButton}
          onPress={handleSave}
        >
          <Text style={styles.primaryText}>
            {existingWorkout
              ? 'Update Workout'
              : 'Save Workout'}
          </Text>
        </TouchableOpacity>

        {/* Cancel button */}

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

        <Text style={styles.versionText}>
          CS624 Software Engineering | Workout Tracker
        </Text>

      </View>
    </ScrollView>
  );
}

// Application styles.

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

  invalidInput: {
    borderColor: COLORS.red,
    borderWidth: 2,
    backgroundColor: '#FFF7F7',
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
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 6,
  },

  selectedExerciseItem: {
    backgroundColor: '#DBEAFE',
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
    marginBottom: 8,
    lineHeight: 20,
  },

  infoBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
  },

  infoText: {
    fontSize: 13,
    color: COLORS.navy,
    lineHeight: 20,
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

  requiredText: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 18,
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
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },

  errorTitle: {
    color: COLORS.red,
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  errorText: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 4,
  },

  fieldError: {
    color: COLORS.red,
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },

  missing: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 20,
    backgroundColor: COLORS.background,
  },

  footer: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 20,
  },

  versionText: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 12,
  },
});

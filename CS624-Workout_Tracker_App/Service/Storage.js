
import AsyncStorage from
  '@react-native-async-storage/async-storage';

// Preserve the original TP02 storage key.
const STORAGE_KEY =
  '@CS624_WorkoutTracker_Workouts';

// Serialize storage writes to prevent overlapping saves.
let writeQueue = Promise.resolve();

// Validate numeric workout fields.
function isValidNumber(value) {
  return (
    (typeof value === 'number' ||
      (typeof value === 'string' &&
        value.trim() !== '')) &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  );
}

// Validate an individual workout record.
export function isValidWorkout(workout) {
  if (
    !workout ||
    typeof workout !== 'object' ||
    Array.isArray(workout)
  ) {
    return false;
  }

  const validId =
    (typeof workout.id === 'string' &&
      workout.id.trim() !== '') ||
    (typeof workout.id === 'number' &&
      Number.isFinite(workout.id));

  const validName =
    typeof workout.name === 'string' &&
    workout.name.trim().length > 0;

  const validSets =
    isValidNumber(workout.sets);

  const validReps =
    isValidNumber(workout.reps);

  const validDuration =
    isValidNumber(workout.duration);

  const validDate =
    typeof workout.date === 'string' &&
    workout.date.trim().length > 0;

  const validCompletion =
    typeof workout.completed === 'boolean';

  const validCategory =
    workout.category === undefined ||
    typeof workout.category === 'string';

  const validType =
    workout.type === undefined ||
    workout.type === 'reps' ||
    workout.type === 'duration';

  const validNotes =
    workout.notes === undefined ||
    typeof workout.notes === 'string';

  return (
    validId &&
    validName &&
    validSets &&
    validReps &&
    validDuration &&
    validDate &&
    validCompletion &&
    validCategory &&
    validType &&
    validNotes
  );
}

// Validate the complete workout collection.
export function validateWorkoutCollection(
  workouts
) {
  if (!Array.isArray(workouts)) {
    throw new Error(
      'Workout data must be an array.'
    );
  }

  const ids = new Set();

  workouts.forEach((workout, index) => {
    if (!isValidWorkout(workout)) {
      throw new Error(
        `Invalid workout record at position ${index + 1}.`
      );
    }

    const id = String(workout.id);

    if (ids.has(id)) {
      throw new Error(
        `Duplicate workout ID at position ${index + 1}.`
      );
    }

    ids.add(id);
  });

  return true;
}

// Normalize older TP02 records while preserving
// their original IDs and other information.
export function normalizeWorkout(workout) {
  return {
    ...workout,

    name: workout.name.trim(),

    sets: Number(workout.sets),

    reps: Number(workout.reps),

    duration: Number(workout.duration),

    completed: workout.completed,

    notes: workout.notes ?? '',
  };
}

// Retrieve saved workouts.
export async function getStoredWorkouts() {
  try {
    // Wait for any previously queued writes.
    await writeQueue;

    const data = await AsyncStorage.getItem(
      STORAGE_KEY
    );

    // A missing storage key is a normal
    // first-launch condition.
    if (data === null) {
      return [];
    }

    let parsed;

    try {
      parsed = JSON.parse(data);
    } catch (error) {
      throw new Error(
        'Saved workout data could not be read.'
      );
    }

    // Do not silently discard damaged records.
    validateWorkoutCollection(parsed);

    return parsed.map(normalizeWorkout);

  } catch (error) {
    console.error(
      'Error loading workouts:',
      error
    );

    throw error;
  }
}

// Validate and save workouts locally.
export async function saveStoredWorkouts(
  workouts
) {
  validateWorkoutCollection(workouts);

  const normalized =
    workouts.map(normalizeWorkout);

  // Capture the current data before queueing.
  const payload = JSON.stringify(normalized);

  // Ensure writes execute in the correct order.
  const operation = writeQueue.then(
    () => AsyncStorage.setItem(
      STORAGE_KEY,
      payload
    )
  );

  // Keep the queue available even if one save fails.
  writeQueue = operation.catch(() => {});

  try {
    await operation;

  } catch (error) {
    console.error(
      'Error saving workouts:',
      error
    );

    throw new Error(
      'Unable to save workout changes.'
    );
  }
}

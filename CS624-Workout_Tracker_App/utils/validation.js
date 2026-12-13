
// Convert a Date into local YYYY-MM-DD format.
export function formatLocalDate(date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Check whether a value is a positive whole number.
export function isPositiveInteger(value) {
  if (
    typeof value !== 'number' &&
    typeof value !== 'string'
  ) {
    return false;
  }

  if (String(value).trim() === '') {
    return false;
  }

  const number = Number(value);

  return (
    Number.isSafeInteger(number) &&
    number > 0
  );
}

// Check whether a value is a positive number.
export function isPositiveNumber(value) {
  if (
    typeof value !== 'number' &&
    typeof value !== 'string'
  ) {
    return false;
  }

  if (String(value).trim() === '') {
    return false;
  }

  const number = Number(value);

  return (
    Number.isFinite(number) &&
    number > 0
  );
}

// Validate a calendar date.
export function isValidDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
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

// Check whether a date is in the future.
export function isFutureDate(
  value,
  now = new Date()
) {
  if (!isValidDate(value)) {
    return false;
  }

  return value > formatLocalDate(now);
}

// Support previously saved TP02 workout dates.
export function getInitialDate(workout) {
  if (!workout) {
    return formatLocalDate(new Date());
  }

  const value = String(
    workout.date ?? ''
  );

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

// Validate exercise names.
export function isValidExerciseName(value) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.trim().length <= 100
  );
}

// Validate optional workout notes.
export function isValidNotes(value) {
  return (
    typeof value === 'string' &&
    value.length <= 500
  );
}

// Validate an entire workout form.
export function validateWorkoutForm(
  {
    name = '',
    category = 'Strength',
    type = 'reps',
    sets = '',
    reps = '',
    duration = '',
    date = '',
    notes = '',
    completed = false,
  } = {},
  now = new Date()
) {
  const errors = {};

  // Exercise name validation.
  if (!isValidExerciseName(name)) {
    errors.name =
      'Please enter an exercise name of 1 to 100 characters.';
  }

  // Category validation.
  if (
    typeof category !== 'string' ||
    category.trim() === ''
  ) {
    errors.category =
      'Please select a workout category.';
  }

  // Exercise type validation.
  if (
    type !== 'reps' &&
    type !== 'duration'
  ) {
    errors.type =
      'Please select a valid exercise type.';
  }

  // Repetition-based exercise validation.
  if (type === 'reps') {
    if (!isPositiveInteger(sets)) {
      errors.sets =
        'Sets must be a positive whole number.';
    }

    if (!isPositiveInteger(reps)) {
      errors.reps =
        'Repetitions must be a positive whole number.';
    }
  }

  // Duration validation.
  if (!isPositiveNumber(duration)) {
    errors.duration =
      'Duration must be greater than zero.';
  }

  // Workout date validation.
  if (!isValidDate(date)) {
    errors.date =
      'Please select a valid workout date.';
  } else if (
    completed === true &&
    isFutureDate(date, now)
  ) {
    errors.date =
      'A future workout cannot be marked as completed.';
  }

  // Completion status validation.
  if (typeof completed !== 'boolean') {
    errors.completed =
      'Invalid workout completion status.';
  }

  // Notes validation.
  if (!isValidNotes(notes)) {
    errors.notes =
      'Workout notes cannot exceed 500 characters.';
  }

  const messages = Object.values(errors);

  return {
    valid: messages.length === 0,
    errors,
    firstError: messages[0] ?? '',
  };
}

// Convert validated form fields into a workout record.
export function normalizeWorkoutInput(
  {
    name,
    category,
    type,
    sets,
    reps,
    duration,
    date,
    notes = '',
    completed = false,
  }
) {
  return {
    name: name.trim(),

    category: category.trim(),

    type,

    sets:
      type === 'duration'
        ? 0
        : Number(sets),

    reps:
      type === 'duration'
        ? 0
        : Number(reps),

    duration: Number(duration),

    date,

    notes: notes.trim(),

    completed,
  };
}


import {
  isPositiveInteger,
  isPositiveNumber,
  isValidDate,
  isFutureDate,
  validateWorkoutForm,
  normalizeWorkoutInput,
} from '../utils/validation';

const referenceDate = new Date(2026, 11, 12, 12);

const validWorkout = {
  name: 'Push-ups',
  category: 'Strength',
  type: 'reps',
  sets: '3',
  reps: '12',
  duration: '20',
  date: '2026-12-12',
  notes: 'Upper body training',
  completed: true,
};

describe('Numeric input validation', () => {
  test('accepts positive whole numbers', () => {
    expect(isPositiveInteger('3')).toBe(true);
  });

  test('rejects zero', () => {
    expect(isPositiveInteger('0')).toBe(false);
  });

  test('rejects negative numbers', () => {
    expect(isPositiveInteger('-5')).toBe(false);
  });

  test('rejects decimal sets and repetitions', () => {
    expect(isPositiveInteger('2.5')).toBe(false);
  });

  test('rejects non-numeric values', () => {
    expect(isPositiveInteger('abc')).toBe(false);
  });

  test('rejects empty numeric values', () => {
    expect(isPositiveInteger('')).toBe(false);
  });

  test('accepts decimal workout duration', () => {
    expect(isPositiveNumber('12.5')).toBe(true);
  });

  test('rejects invalid workout duration', () => {
    expect(isPositiveNumber('0')).toBe(false);
    expect(isPositiveNumber('-10')).toBe(false);
    expect(isPositiveNumber('abc')).toBe(false);
  });
});

describe('Workout date validation', () => {
  test('accepts a valid calendar date', () => {
    expect(isValidDate('2026-12-12')).toBe(true);
  });

  test('rejects an invalid calendar date', () => {
    expect(isValidDate('2026-02-30')).toBe(false);
  });

  test('handles leap year dates correctly', () => {
    expect(isValidDate('2024-02-29')).toBe(true);
    expect(isValidDate('2026-02-29')).toBe(false);
  });

  test('identifies future workout dates', () => {
    expect(
      isFutureDate('2026-12-13', referenceDate)
    ).toBe(true);

    expect(
      isFutureDate('2026-12-12', referenceDate)
    ).toBe(false);
  });
});

describe('Workout form validation', () => {
  test('accepts valid workout information', () => {
    const result = validateWorkoutForm(
      validWorkout,
      referenceDate
    );

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  test('rejects an empty exercise name', () => {
    const result = validateWorkoutForm(
      {
        ...validWorkout,
        name: '',
      },
      referenceDate
    );

    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
  });

  test('rejects invalid sets and repetitions', () => {
    const result = validateWorkoutForm(
      {
        ...validWorkout,
        sets: '0',
        reps: '-5',
      },
      referenceDate
    );

    expect(result.valid).toBe(false);
    expect(result.errors.sets).toBeDefined();
    expect(result.errors.reps).toBeDefined();
  });

  test('rejects zero workout duration', () => {
    const result = validateWorkoutForm(
      {
        ...validWorkout,
        duration: '0',
      },
      referenceDate
    );

    expect(result.valid).toBe(false);
    expect(result.errors.duration).toBeDefined();
  });

  test('accepts duration-based workouts without sets', () => {
    const result = validateWorkoutForm(
      {
        ...validWorkout,
        name: 'Running',
        category: 'Cardio',
        type: 'duration',
        sets: '',
        reps: '',
        duration: '30',
      },
      referenceDate
    );

    expect(result.valid).toBe(true);
  });

  test('rejects future completed workouts', () => {
    const result = validateWorkoutForm(
      {
        ...validWorkout,
        date: '2026-12-13',
        completed: true,
      },
      referenceDate
    );

    expect(result.valid).toBe(false);
    expect(result.errors.date).toBeDefined();
  });

  test('accepts future pending workouts', () => {
    const result = validateWorkoutForm(
      {
        ...validWorkout,
        date: '2026-12-13',
        completed: false,
      },
      referenceDate
    );

    expect(result.valid).toBe(true);
  });
});

describe('Workout input normalization', () => {
  test('normalizes workout information', () => {
    const result = normalizeWorkoutInput({
      ...validWorkout,
      name: '  Push-ups  ',
      notes: '  Upper body training  ',
    });

    expect(result.name).toBe('Push-ups');
    expect(result.sets).toBe(3);
    expect(result.reps).toBe(12);
    expect(result.duration).toBe(20);
    expect(result.notes).toBe('Upper body training');

    const running = normalizeWorkoutInput({
      ...validWorkout,
      name: 'Running',
      type: 'duration',
      sets: '3',
      reps: '12',
      duration: '30',
    });

    expect(running.sets).toBe(0);
    expect(running.reps).toBe(0);
    expect(running.duration).toBe(30);
  });
});

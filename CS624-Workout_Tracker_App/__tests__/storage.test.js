
import AsyncStorage from
  '@react-native-async-storage/async-storage';

import {
  isValidWorkout,
  validateWorkoutCollection,
  normalizeWorkout,
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  getStoredWorkouts,
  saveStoredWorkouts,
} from '../Service/Storage';

// Mock AsyncStorage so the tests do not modify
// real application data.
jest.mock(
  '@react-native-async-storage/async-storage',
  () => ({
    __esModule: true,
    default: {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    },
  })
);

// Sample valid workout.
const validWorkout = {
  id: 'workout-001',
  name: 'Push-ups',
  category: 'Strength',
  type: 'reps',
  sets: 3,
  reps: 12,
  duration: 20,
  date: '2026-12-12',
  notes: 'Upper body training',
  completed: true,
};

// Sample duration-based workout.
const runningWorkout = {
  id: 'workout-002',
  name: 'Running',
  category: 'Cardio',
  type: 'duration',
  sets: 0,
  reps: 0,
  duration: 30,
  date: '2026-12-12',
  notes: 'Morning run',
  completed: false,
};

beforeEach(() => {
  jest.resetAllMocks();

  AsyncStorage.getItem.mockResolvedValue(null);
  AsyncStorage.setItem.mockResolvedValue(undefined);
});

describe('Workout record validation', () => {
  // Test 1.
  test('accepts a valid repetition-based workout', () => {
    expect(
      isValidWorkout(validWorkout)
    ).toBe(true);
  });

  // Test 2.
  test('accepts a valid duration-based workout', () => {
    expect(
      isValidWorkout(runningWorkout)
    ).toBe(true);
  });

  // Test 3.
  test('rejects invalid workout records', () => {
    expect(
      isValidWorkout(null)
    ).toBe(false);

    expect(
      isValidWorkout({
        ...validWorkout,
        name: '',
      })
    ).toBe(false);

    expect(
      isValidWorkout({
        ...validWorkout,
        completed: 'yes',
      })
    ).toBe(false);

    expect(
      isValidWorkout({
        ...validWorkout,
        duration: -20,
      })
    ).toBe(false);
  });

  // Test 4.
  test('rejects a collection that is not an array', () => {
    expect(() =>
      validateWorkoutCollection({
        workout: validWorkout,
      })
    ).toThrow();
  });

  // Test 5.
  test('rejects duplicate workout IDs', () => {
    expect(() =>
      validateWorkoutCollection([
        validWorkout,
        {
          ...runningWorkout,
          id: validWorkout.id,
        },
      ])
    ).toThrow();
  });
});

describe('Workout record normalization', () => {
  // Test 6.
  test('normalizes legacy numerical and text fields', () => {
    const result = normalizeWorkout({
      ...validWorkout,
      name: '  Push-ups  ',
      sets: '3',
      reps: '12',
      duration: '20',
      notes: 'Upper body training',
    });

    expect(result.name).toBe('Push-ups');
    expect(result.sets).toBe(3);
    expect(result.reps).toBe(12);
    expect(result.duration).toBe(20);
    expect(result.completed).toBe(true);
  });
});

describe('Reading workouts from AsyncStorage', () => {
  // Test 7.
  test('returns an empty list when no workouts exist', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce(
      null
    );

    const result = await getStoredWorkouts();

    expect(result).toEqual([]);
    expect(AsyncStorage.getItem)
      .toHaveBeenCalledTimes(1);
  });

  // Test 8.
  test('retrieves previously stored workouts', async () => {
    const savedWorkouts = [
      validWorkout,
      runningWorkout,
    ];

    AsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify(savedWorkouts)
    );

    const result = await getStoredWorkouts();

    expect(result).toHaveLength(2);

    expect(result[0].name).toBe('Push-ups');
    expect(result[1].name).toBe('Running');
  });

  // Test 9.
  test('rejects corrupted stored JSON', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce(
      '{invalid-json'
    );

    await expect(
      getStoredWorkouts()
    ).rejects.toThrow();
  });

  // Test 10.
  test('reports storage read failures', async () => {
    AsyncStorage.getItem.mockRejectedValueOnce(
      new Error('Storage read failed')
    );

    await expect(
      getStoredWorkouts()
    ).rejects.toThrow();
  });
});

describe('Saving workouts to AsyncStorage', () => {
  // Test 11.
  test('saves valid workout records', async () => {
    const workouts = [
      validWorkout,
      runningWorkout,
    ];

    await saveStoredWorkouts(workouts);

    expect(AsyncStorage.setItem)
      .toHaveBeenCalledTimes(1);

    const [key, storedValue] =
      AsyncStorage.setItem.mock.calls[0];

    expect(typeof key).toBe('string');
    expect(JSON.parse(storedValue))
      .toEqual(workouts);
  });

  // Test 12.
  test('reports write failures and allows recovery', async () => {
    AsyncStorage.setItem.mockRejectedValueOnce(
      new Error('Storage write failed')
    );

    await expect(
      saveStoredWorkouts([validWorkout])
    ).rejects.toThrow();

    AsyncStorage.setItem.mockResolvedValueOnce(
      undefined
    );

    await saveStoredWorkouts([
      validWorkout,
      runningWorkout,
    ]);

    expect(AsyncStorage.setItem)
      .toHaveBeenCalledTimes(2);

    const storedValue =
      AsyncStorage.setItem.mock.calls[1][1];

    expect(JSON.parse(storedValue))
      .toHaveLength(2);
  });
const KEY = '@CS624_WorkoutTracker_Workouts';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  console.error.mockRestore();
});

test('returns an empty list when nothing is saved', async () => {
  await expect(getStoredWorkouts()).resolves.toEqual([]);
});

test('saves and loads workouts as JSON', async () => {
  const workouts = [{ id: '1', name: 'Squats', completed: false }];

  await saveStoredWorkouts(workouts);

  expect(await AsyncStorage.getItem(KEY)).toBe(JSON.stringify(workouts));
  await expect(getStoredWorkouts()).resolves.toEqual(workouts);
});

test('rejects saved data that is not a list', async () => {
  await AsyncStorage.setItem(KEY, JSON.stringify({ not: 'a list' }));

  await expect(getStoredWorkouts()).rejects.toThrow(
    'Saved workout data is invalid'
  );
});

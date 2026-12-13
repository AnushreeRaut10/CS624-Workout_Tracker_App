import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  getStoredWorkouts,
  saveStoredWorkouts,
} from '../Service/Storage';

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

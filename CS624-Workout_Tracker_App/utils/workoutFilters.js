
import { getWorkoutDate } from './progress';

// Calculate workout summary statistics.
export function getWorkoutSummary(workouts = []) {
  const total = workouts.length;

  const completed = workouts.filter(
    workout => workout.completed === true
  ).length;

  const pending = total - completed;

  const percent = total === 0
    ? 0
    : (completed / total) * 100;

  return {
    total,
    completed,
    pending,
    percent,
  };
}

// Search workouts by exercise name,
// category or workout notes.
export function searchWorkouts(
  workouts = [],
  query = ''
) {
  const keyword = String(query ?? '')
    .trim()
    .toLowerCase();

  return workouts.filter(workout => {
    const searchableText = [
      workout.name ?? '',
      workout.category ?? '',
      workout.notes ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return keyword
      .split(/\s+/)
      .every(word =>
        searchableText.includes(word)
      );
  });
}

// Filter workouts by completion status.
export function filterByStatus(
  workouts = [],
  status = 'all'
) {
  if (status === 'completed') {
    return workouts.filter(
      workout => workout.completed === true
    );
  }

  if (status === 'pending') {
    return workouts.filter(
      workout => workout.completed !== true
    );
  }

  return [...workouts];
}

// Sort workouts by date without modifying
// the original workout array.
export function sortWorkouts(
  workouts = [],
  order = 'newest'
) {
  return workouts
    .map((workout, index) => ({
      workout,
      index,
      time:
        getWorkoutDate(workout)?.getTime()
        ?? null,
    }))
    .sort((a, b) => {
      // Place unreadable dates at the end.
      if (a.time === null && b.time !== null) {
        return 1;
      }

      if (b.time === null && a.time !== null) {
        return -1;
      }

      if (a.time === null && b.time === null) {
        return a.index - b.index;
      }

      const difference =
        order === 'oldest'
          ? a.time - b.time
          : b.time - a.time;

      return difference || a.index - b.index;
    })
    .map(item => item.workout);
}

// Combine search, status filtering and sorting.
export function filterWorkouts(
  workouts = [],
  {
    search = '',
    status = 'all',
    sort = 'newest',
  } = {}
) {
  const searchResults = searchWorkouts(
    workouts,
    search
  );

  const statusResults = filterByStatus(
    searchResults,
    status
  );

  return sortWorkouts(
    statusResults,
    sort
  );
}

// Default filter configuration.
export const DEFAULT_FILTERS = {
  search: '',
  status: 'all',
  sort: 'newest',
};

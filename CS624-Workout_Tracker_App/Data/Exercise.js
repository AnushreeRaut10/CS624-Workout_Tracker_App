
export const exercises = [
  {
    id: '1',
    name: 'Push-ups',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '2',
    name: 'Squats',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '3',
    name: 'Lunges',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '4',
    name: 'Pull-ups',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '5',
    name: 'Deadlifts',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '6',
    name: 'Plank',
    category: 'Core',
    type: 'duration',
  },
  {
    id: '7',
    name: 'Sit-ups',
    category: 'Core',
    type: 'reps',
  },
  {
    id: '8',
    name: 'Crunches',
    category: 'Core',
    type: 'reps',
  },
  {
    id: '9',
    name: 'Running',
    category: 'Cardio',
    type: 'duration',
  },
  {
    id: '10',
    name: 'Walking',
    category: 'Cardio',
    type: 'duration',
  },
  {
    id: '11',
    name: 'Cycling',
    category: 'Cardio',
    type: 'duration',
  },
  {
    id: '12',
    name: 'Jumping Jacks',
    category: 'Cardio',
    type: 'reps',
  },
  {
    id: '13',
    name: 'Burpees',
    category: 'Full Body',
    type: 'reps',
  },
  {
    id: '14',
    name: 'Mountain Climbers',
    category: 'Full Body',
    type: 'reps',
  },
  {
    id: '15',
    name: 'Jump Rope',
    category: 'Cardio',
    type: 'duration',
  },
  {
    id: '16',
    name: 'Bench Press',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '17',
    name: 'Dumbbell Rows',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '18',
    name: 'Bicep Curls',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '19',
    name: 'Shoulder Press',
    category: 'Strength',
    type: 'reps',
  },
  {
    id: '20',
    name: 'Leg Raises',
    category: 'Core',
    type: 'reps',
  },
  {
    id: '21',
    name: 'Russian Twists',
    category: 'Core',
    type: 'reps',
  },
  {
    id: '22',
    name: 'Side Plank',
    category: 'Core',
    type: 'duration',
  },
  {
    id: '23',
    name: 'Swimming',
    category: 'Cardio',
    type: 'duration',
  },
  {
    id: '24',
    name: 'Rowing',
    category: 'Full Body',
    type: 'duration',
  },
  {
    id: '25',
    name: 'Kettlebell Swings',
    category: 'Full Body',
    type: 'reps',
  },
  {
    id: '26',
    name: 'Hamstring Stretch',
    category: 'Flexibility',
    type: 'duration',
  },
  {
    id: '27',
    name: 'Shoulder Stretch',
    category: 'Flexibility',
    type: 'duration',
  },
  {
    id: '28',
    name: 'Yoga',
    category: 'Flexibility',
    type: 'duration',
  },
  {
    id: '29',
    name: 'Single-leg Balance',
    category: 'Balance',
    type: 'duration',
  },
  {
    id: '30',
    name: 'Heel-to-toe Walk',
    category: 'Balance',
    type: 'duration',
  },
];

// Available exercise categories.
export const exerciseCategories = [
  'Strength',
  'Cardio',
  'Core',
  'Full Body',
  'Flexibility',
  'Balance',
];

// Search exercises by name, category or type.
export function searchExercises(
  query = '',
  category = 'All'
) {
  const keyword = String(query ?? '')
    .trim()
    .toLowerCase();

  return exercises.filter(exercise => {
    const typeLabel =
      exercise.type === 'duration'
        ? 'duration time minutes'
        : 'reps repetitions sets';

    const searchableText = [
      exercise.name,
      exercise.category,
      typeLabel,
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch = keyword
      .split(/\s+/)
      .every(word =>
        searchableText.includes(word)
      );

    const matchesCategory =
      category === 'All' ||
      exercise.category === category;

    return matchesSearch && matchesCategory;
  });
}

// Find an exercise by its name.
export function findExerciseByName(name = '') {
  const keyword = String(name ?? '')
    .trim()
    .toLowerCase();

  return exercises.find(
    exercise =>
      exercise.name.toLowerCase() === keyword
  );
}

// Find an exercise by its ID.
export function findExerciseById(id) {
  return exercises.find(
    exercise => exercise.id === String(id)
  );
}

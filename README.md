# CS624-Workout_Tracker_App
A mobile application has been developed using React Native and Expo to serve as a comprehensive workout tracker. This application facilitates the management of individual workout routines, enables users to search for specific exercises, monitors long-term fitness progress, and ensures data persistence through local storage mechanisms.

# CS624 Workout Tracker Mobile Application
[![Workout Tracker CI](https://github.com/AnushreeRaut10/CS624-Workout_Tracker_App/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AnushreeRaut10/CS624-Workout_Tracker_App/actions/workflows/ci.yml)

## Project Description:
Workout Tracker is a cross-platform application built with React Native and Expo, created as part of the CS624 Software Engineering course at City University of Seattle.
This application empowers users to orchestrate, document, oversee, and track their physical training regimes while establishing weekly fitness objectives and visualizing exercise trajectories.
All workout data is retained locally through AsyncStorage.

## Project Objectives:
1. Implement workout CRUD operations.
2. Provide exercise search.
3. Monitor the status of both concluded and unfinished training sessions.
4. Determine the statistical metrics of your workout progression.
5. Save workout information locally.
6. Demonstrate React Native development concepts.
7. Collaborate using GitHub.

## Project Features:
1. You can create, view, edit, and delete workouts.
2. Comprising a searchable repository of thirty exercises, the collection is systematically organized into six distinct categories.
3. Support for custom, repetition-based, and duration-based exercises.
4. Users can search, filter, and sort their workout history.
5. Workout completion tracking and input validation.
6. Progress dashboard with workout statistics.
7. Weekly fitness objectives and activity tracking charts.
8. Exercise category breakdown.
9. Persistent local storage with error handling.
10. Automated unit testing and continuous integration.

## Application Screenshots:

<p align="center">
  <img src="docs/screenshots/workouts.png" width="250" alt="My Workouts">
  <img src="docs/screenshots/progress.png" width="250" alt="My Progress">
  <img src="docs/screenshots/progress_week.png" width="250" alt="Weekly Activity">
</p>

Additional screenshots are available in [docs/screenshots](docs/screenshots/).

## Technologies Used:
1. React Native
2. Expo
3. JavaScript
4. React Navigation
5. React Hooks
6. AsyncStorage
7. GitHub

## Output Screens:
### My Workout Screen:
Displays workout records and allows users to modify, remove, or designate workouts as completed.

### Add/Edit Workout Screen:
Allows users to search exercises, enter workout details, and records are saved or updated accordingly.

### Workout Screen:
Displays workout counts, completion percentage, total sets, and recorded workout duration.

## Installation and Setup:

Prerequisites: Node.js 24, npm, and Git.

```bash
git clone https://github.com/AnushreeRaut10/CS624-Workout_Tracker_App.git

cd CS624-Workout_Tracker_App/CS624-Workout_Tracker_App

npm ci
```
### Run the Application:

```bash
npx expo start --web --port 8081
```

Open the URL displayed in the terminal.

For GitHub Codespaces, forward port 8081 through the Ports panel or a tunneling service.

## Automated Testing:

Run all unit tests:

```bash
npm test
```

Generate code coverage:

```bash
npm run test:coverage
```

### Recorded Test Results:

| Metric | Result |
|--------| ------:|
| Test suites passed | 5/5 |
| Automated tests passed | 80/80 |
| Test pass rate | 100% |
| Statement coverage | 85.92% |
| Branch coverage | 62.31% |
| Function coverage | 98.57% |
| Line coverage | 85.92% |

Coverage applies to the configured utility, exercise data, and storage modules.

- [Unit Test Results](CS624-Workout_Tracker_App/docs/UNIT_TEST_RESULTS.txt)
- [Coverage Results](CS624-Workout_Tracker_App/docs/COVERAGE_RESULTS.txt)

## Data Storage:
Workout records are stored locally using React Native AsyncStorage.
The initial application does not require a distant database or backend server.

## Continuous Integration:

GitHub Actions automates dependency installation, unit testing, and code coverage reporting.

Production web build verification can also be performed using:

```bash
npx expo export --platform web
```

View the latest [GitHub Actions results](https://github.com/AnushreeRaut10/CS624-Workout_Tracker_App/actions).

## Known Limitations and Future Enhancements:
1. Exercise metrics are retained on the local device and are not synchronized to any cloud infrastructure.
2. Erasing the storage allocated to a browser or application may result in the loss of stored records.
3. Automated testing predominantly encompasses business logic.
4. Subsequent iterations are poised to incorporate robust user authentication mechanisms, cloud-based backup solutions, seamless integration with exercise tracking APIs, and an expanded suite of user interface tests.

## Team Collaboration:
### Team Members:
1. Anushree Raut
2. Daniel Hall
3. Dhrumee Patel

## Course Information:
Course: CS624 Software Engineering
Institution: City University of Seattle
Project: Workout Tracker Application

## Project structure

```
CS624-Workout_Tracker_App/          repository root
├── README.md
├── LICENSE
├── docs/
│   └── screenshots/                app screenshots used in this README
└── CS624-Workout_Tracker_App/      the Expo app
    ├── App.js                      root component: workout state, CRUD functions, navigation
    ├── index.js                    registers App with Expo
    ├── app.json                    Expo configuration
    ├── package.json
    ├── jest.setup.js               mocks AsyncStorage for tests
    ├── __tests__/                  unit tests
    ├── Data/
    │   └── Exercise.js             exercise library and search helpers
    ├── Service/
    │   └── Storage.js              load and save workouts with AsyncStorage
    ├── OutputScreen/
    │   ├── MyWorkoutScreen.js      home screen: summary, history, filters
    │   ├── AddOrEditWorkoutScreen.js  form to create or update a workout
    │   └── WorkoutScreen.js        progress statistics, weekly goal and chart
    └── assets/                     app icons and splash image
```

## How it works

All workouts live in one array in `App.js` (`useState`). The functions that change it (`addWorkout`, `updateWorkout`, `deleteWorkout`, `toggleWorkoutCompletion`) are passed to each screen through the stack navigator, so every screen always shows the same data.

Two `useEffect` hooks connect that array to storage: one loads saved workouts when the app starts, and one saves the array whenever it changes. A `loading` flag stops the empty starting array from overwriting saved data before it has been read. The weekly goal is saved separately under its own key.

Workouts saved by the earlier (TP02) version of the app still load: dates in the old format are read from the workout's timestamp-based id.

## License

[MIT](LICENSE)

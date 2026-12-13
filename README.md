# CS624-Workout_Tracker_App
A mobile application has been developed using React Native and Expo to serve as a comprehensive workout tracker. This application facilitates the management of individual workout routines, enables users to search for specific exercises, monitors long-term fitness progress, and ensures data persistence through local storage mechanisms.

# CS624 Workout Tracker Mobile Application

## Project Description:
The Workout Tracker Mobile Application constitutes a collaborative team endeavor. This application is engineered to facilitate user planning to oversee and monitor their exercise regimens.

## Project Objectives:
1. Implement workout CRUD operations.
2. Provide exercise search.
3. Monitor the status of both concluded and unfinished training sessions.
4. Determine the statistical metrics of your workout progression.
5. Save workout information locally.
6. Demonstrate React Native development concepts.
7. Collaborate using GitHub.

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

## Installation:
1. Clone the project repository.
2. Access the project directory.
3. Run 'npm install'.
4. Execute the command 'npx expo start'.
5. Open the application using a compatible development environment.

## Data Storage:
Workout records are stored locally using React Native AsyncStorage.
The initial application does not require a distant database or backend server.

## Team Collaboration:
Team members will use feature branches and pull requests to develop and integrate application components.

## Implementation Status:
Starter implementation prepared.
Implementation verification, device testing, and completed team contributions.

## Future Improvements:
1. Exercise API integration
2. Advanced progress charts
3. Exercise categories and filters
4. Optional cloud-based synchronization
5. Additional fitness statistics


# Workout Tracker

A mobile app for planning, logging and tracking workouts, built with **React Native** and **Expo** for the CS624 team project at City University of Seattle.

Users can create workouts from a 30-exercise library, mark them complete, set a weekly goal and see their progress by day, by week and by category. All data is saved on the device, so nothing is lost when the app closes.

<p align="center">
  <img src="docs/screenshots/workouts.png" width="230" alt="My Workouts screen with summary and workout list">
  <img src="docs/screenshots/add_library.png" width="230" alt="Add New Workout screen with exercise library search">
  <img src="docs/screenshots/progress_week.png" width="230" alt="My Progress screen with weekly activity chart">
</p>

## Features

**My Workouts**
- Summary of total, completed and pending workouts, with a completion bar
- Search workout history by exercise name
- Filter by status (All, Completed, Pending) and sort by date (newest or oldest)
- Mark a workout completed or incomplete, edit it, or delete it after confirmation (works on phone and web)

**Add / Edit Workout**
- Exercise library of 30 exercises in 6 categories (Strength, Cardio, Core, Full Body, Flexibility, Balance), searchable by name, category or type
- Repetition-based exercises record sets and reps; duration-based exercises record minutes only
- Workout date, optional notes (up to 500 characters) and a Completed switch
- Validation with clear on-screen messages: name required, positive whole numbers for sets and reps, duration above zero, a real date, and no completed workouts in the future

**My Progress**
- Overall statistics: total, completed and pending workouts, completion rate and minutes
- Weekly goal (1–7 workouts) saved on the device, with a progress bar
- Monday–Sunday chart of completed minutes, with previous/next week navigation
- Totals for sets, repetitions and average duration (logged vs. completed)
- Completed workouts by category and the most frequently completed exercise

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 58 |
| UI | React Native 0.88, React 19.3 (Hooks: `useState`, `useEffect`, `useMemo`, `useRef`) |
| Navigation | React Navigation 7 (native stack) |
| Storage | `@react-native-async-storage/async-storage` 2.2 |
| Testing | Jest with `jest-expo` |

## Getting started

You need [Node.js](https://nodejs.org/) (LTS) and, to run on a phone, the **Expo Go** app from the App Store or Google Play.

```bash
git clone https://github.com/AnushreeRaut10/CS624-Workout_Tracker_App.git
cd CS624-Workout_Tracker_App/CS624-Workout_Tracker_App
npm install
npx expo start
```

Then:
- **Phone:** scan the QR code in the terminal with Expo Go (Android) or the Camera app (iOS).
- **Web:** press `w` in the terminal.
- **Emulator:** press `a` (Android) or `i` (iOS simulator, macOS only).

## Running the tests

From the app folder (the inner `CS624-Workout_Tracker_App`, where `package.json` is):

```bash
npm test
```

24 unit tests cover the exercise library and search (`Data/Exercise.js`), the progress and weekly calculations (`OutputScreen/WorkoutScreen.js`) and saving and loading workouts (`Service/Storage.js`).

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

## Team

| Member | Contributions |
|---|---|
| Daniel Hall | _[add the features or files you worked on]_ |
| Dhrumee Patel | Progress screen, weekly goal and chart |
| Anushree Raut | _[add the features or files you worked on]_ |

## Course

CS624 team project, MS in Computer Science, School of Technology & Computing, City University of Seattle.

## License

[MIT](LICENSE)

# Smart Campus Room Availability Checker

A React and TypeScript app that checks whether a fictional campus study room can be booked for a time window. It uses in-memory mock data and a fixed reference time of 08:00.

**Live demo:** https://khanshaiymm.github.io/Smart-Campus-Room-Availability-Checker/ (published from `main` by [`.github/workflows/pages.yml`](.github/workflows/pages.yml))

All source code lives in [`project/`](project/). See [`project/README.md`](project/README.md) for features, structure and limitations.

## Quick start

```
cd project
npm install
npm run dev
```

## Tests

```
cd project
npm test
python -m unittest test_booking -v
```

GitHub Actions runs both suites and the production build on every pull request to `main` ([`.github/workflows/tests.yml`](.github/workflows/tests.yml)).

## Team workflow

Changes go through an issue, a feature branch and a pull request. A teammate other than the author reviews and approves the pull request before it is merged. See the [Practice 13 report](project/PRACTICE_13_REPORT.md).

# Contributing to the Deadpool Betting Engine

First off, thank you for considering contributing! Your help is essential for keeping this project great.

## Ways to Contribute

-   **Reporting Bugs:** If you find a bug, please create an issue in our issue tracker. Describe the bug, how to reproduce it, and what you expected to happen.
-   **Suggesting Enhancements:** If you have an idea for a new feature or an improvement to an existing one, create an issue to outline your proposal.
-   **Writing Code:** If you want to fix a bug or implement a feature, we welcome pull requests.

## Pull Request Process

1.  **Fork the repository** and create your branch from `main`.
2.  **Install dependencies** by running `npm install`.
3.  **Make your changes.** Please adhere to the existing code style.
4.  **Ensure the code lints.** Run `npm run eslint` to check for any linting errors.
5.  **Update documentation** if you are adding or changing a feature. This includes the `README.md` and any relevant guides in the `/docs` folder.
6.  **Submit the pull request.** Provide a clear description of the problem and solution. Include the relevant issue number if applicable.

## Code Style Guidelines

-   **JavaScript/JSX:** We follow the rules defined in the `eslint-config-react-app` package. Use 2 spaces for indentation.
-   **File Naming:**
    -   React components: `PascalCase.jsx` (e.g., `MyComponent.jsx`)
    -   Hooks and utilities: `camelCase.js` (e.g., `useMyHook.js`)
-   **Imports:** Use absolute paths with the `@/` alias, which maps to the `src/` directory.
    -   **Correct:** `import MyComponent from '@/components/MyComponent';`
    -   **Incorrect:** `import MyComponent from '../components/MyComponent';`
-   **Comments:** Add comments to explain complex logic or non-obvious parts of your code.

## Issue and Bug Reports

When reporting a bug, please include:

-   A clear and descriptive title.
-   Steps to reproduce the bug.
-   The observed behavior and what you expected to happen.
-   Screenshots or animated GIFs, if helpful.
-   Your operating system and browser version.

Thank you for your contribution!
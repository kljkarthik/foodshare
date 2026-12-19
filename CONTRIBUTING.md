# Contributing to FoodShare

Thank you for your interest. FoodShare's original source code is licensed under the [ISC License](LICENSE). By submitting a contribution, you confirm that you have the rights to contribute it under that license. See [LICENSING.md](LICENSING.md) for third-party materials and attribution requirements.

## Workflow

1. For non-security bugs, open a GitHub issue with the expected and actual result, reproduction steps, Node.js version and redacted logs. Discuss larger changes before starting.
2. Work on a separate branch; keep the scope focused and preserve unrelated behavior.
3. Follow the existing JavaScript style and explain meaningful changes.
4. Run the tests in [README.md](README.md#tests) using a disposable local database. Include regression tests for fixes and describe tests run or limitations in the PR.
5. Open a pull request with the problem, changes, test results and screenshots for UI changes.

Do not submit real donor data, contact details, verification documents, JWTs, credentials or database exports. Use synthetic fixtures. Only submit work you have rights to contribute.

The maintainer reviews changes before merging; no response time or release schedule is promised. Follow [SECURITY.md](SECURITY.md) for vulnerability reports rather than public issues.

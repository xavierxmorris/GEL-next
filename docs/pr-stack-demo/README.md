# Stacked pull requests

A pull request (PR) stack is a sequence of small, dependent changes reviewed and merged in order. Each PR contains one focused step rather than bundling the entire change into a single large review.

Dependencies run from bottom to top:

- The bottom PR targets the repository's default branch.
- Each higher PR targets the branch immediately below it.
- Review and merge the stack from the bottom upward.

Small dependent PRs reduce review scope, make intent clearer, and let reviewers give feedback earlier without losing the relationship between changes.

This demo has two layers:

1. **Layer 1:** introduces this explanation and targets `main`.
2. **Layer 2:** builds on Layer 1 and targets the Layer 1 branch.

The pull requests are first created as ordinary app-native PRs. GitHub stack metadata is registered only after both PRs exist.

See the [worked two-layer example](example.md) for the exact branch and PR chain.

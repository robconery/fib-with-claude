# Rules

Always write clear and readable code so that someday, if someone picks up this code, they can understand what is going on.

Variable names should be readable and understandable.

## Project Structure

 - All logic goes in a `lib` directory
 - Configuration goes in a `config` directory in the root
 - Tests should use the Jest framework and live in a `tests` directory in the root.

## Code Style

I am a _strict_ believer in code quality, which means the `design-principles`, `gof-patterns`, and `solid-principles` skills should be applied to the code as necessary.

I am a *casual* follower of typescript best practices, so use of `typescript-best-practices` is wanted, but only if it doesn't cause nonsense.

## Testing

- Follow all guidelines in the `bdd-specs` skill.
- Create user stories using the `user-stories` skill before writing the specs.

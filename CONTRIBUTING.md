# Contributing to Village Marketplace

Thank you for your interest in contributing to Village Marketplace! This document provides
guidelines and instructions for contributing to our monorepo.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Code Style](#code-style)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)

## Getting Started

1. Fork the repository on GitHub
2. Clone your fork locally
3. Set up the development environment
4. Create a new branch for your changes
5. Make your changes and test thoroughly
6. Submit a pull request

## Development Setup

### Prerequisites

- Node.js (v18 or higher)
- npm or pnpm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/village-marketplace.git
cd village-marketplace

# Install dependencies
npm install

# Set up git hooks
npm run prepare
```

## Project Structure

Our monorepo is organized as follows:

```
village-marketplace/
├── web/              # Next.js frontend application
├── services/         # Backend microservices
├── infra/           # Infrastructure as Code
├── ml/              # Machine Learning models and pipelines
├── docs/            # Project documentation
└── .github/         # GitHub workflows and templates
```

### Workspace Guidelines

- **web/**: Contains the Next.js frontend application with TypeScript and SSR
- **services/**: Backend APIs and microservices (each in its own subdirectory)
- **infra/**: Terraform, Docker, and deployment configurations
- **ml/**: ML models, training scripts, and data pipelines
- **docs/**: Documentation, architecture diagrams, and guides

## Code Style

We use automated tools to maintain consistent code style:

- **TypeScript** for type safety
- **ESLint** for code linting
- **Prettier** for code formatting

### Commands

```bash
# Check code style
npm run lint
npm run format:check

# Fix code style issues
npm run lint:fix
npm run format

# Type checking
npm run type-check
```

## Commit Guidelines

We follow conventional commits format:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```
feat(web): add user authentication page
fix(services): resolve database connection issue
docs: update API documentation
```

## Pull Request Process

1. **Create a descriptive branch name**: `feature/user-auth` or `fix/login-bug`

2. **Write clear commit messages** following our commit guidelines

3. **Update documentation** if your changes affect the API or user interface

4. **Add tests** for new functionality

5. **Ensure all checks pass**:

   ```bash
   npm run lint
   npm run type-check
   npm run test
   ```

6. **Fill out the PR template** completely

7. **Request review** from appropriate team members

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests for specific workspace
npm run test --workspace=web
npm run test --workspace=services

# Run tests in watch mode
npm run test:watch
```

### Test Guidelines

- Write unit tests for all new functions and components
- Include integration tests for API endpoints
- Add end-to-end tests for critical user flows
- Maintain at least 80% code coverage

## Code Review Guidelines

### For Authors

- Keep PRs small and focused
- Write descriptive PR titles and descriptions
- Respond to feedback promptly
- Ensure CI passes before requesting review

### For Reviewers

- Review within 2 business days
- Focus on logic, security, and maintainability
- Be constructive in feedback
- Approve when ready, request changes when needed

## Getting Help

- Check existing [Issues](https://github.com/village-marketplace/village-marketplace/issues)
- Review [Documentation](./docs/)
- Ask questions in PR comments
- Reach out to maintainers

## License

By contributing, you agree that your contributions will be licensed under the same license as the
project.

Thank you for contributing to Village Marketplace! 🎉

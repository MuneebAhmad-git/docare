# DoCare – Project Overview

## About the Project

DoCare is a personal health management platform that aims to make it easier for people to keep track of their everyday health and wellness.

Instead of having health information scattered across different apps or notebooks, DoCare brings important things like workouts, sleep, water intake, nutrition and health records together in one place.

The idea is to create something simple, useful and comfortable to use in everyday life.

## What We Want to Build

The application will include the following modules:

1. Authentication – Secure user registration and login.
2. Workouts – Keep track of exercise and physical activity.
3. Sleep – Record sleep duration and sleep patterns.
4. Water – Monitor daily water intake.
5. Nutrition – Track meals and nutritional information.
6. Health Records – Store and manage personal health information.
7. Dashboard – Display an overview of the user's health activities.
8. AI Assistant – Provide an AI-powered interface for general health and wellness assistance.

## Technologies

We will use the following technologies to develop DoCare:

- Next.js – Main application framework.
- TypeScript – For more reliable and maintainable code.
- Tailwind CSS – For styling and responsive layouts.
- shadcn/ui – For reusable interface components.
- Supabase – For database management and authentication.
- ESLint – For maintaining code quality.
- Vercel – For hosting and deployment.

## Design Approach

The interface should feel clean, modern and easy to navigate.

The main layout will include a sidebar, a top navigation bar and a dashboard containing useful health summaries.

Both light and dark themes will be supported, and the application should work properly on desktop, tablet and mobile devices.

## Database and Security

Supabase will be used to store application data and manage user authentication.

Personal health information must remain private. Row Level Security (RLS) policies will be implemented so users can only access information they are authorized to view.

## Development Plan

Development will be divided into smaller modules so that each part can be built, tested and reviewed separately.

We will use GitHub branches and pull requests to manage contributions and review changes before merging them into the main project.

## Deployment

The application will be connected to Vercel for deployment.

Preview deployments will help us check changes before they become part of the live application.

## Our Goal

Our goal is to build a reliable and user-friendly platform that helps people understand and manage their everyday health information more conveniently.

## 9. Commit Message Guidelines

To keep the project history organized and easy to understand, all team members should follow a consistent commit message format.

Format:

type: short description of changes

Commit types:

- feat: New features
- fix: Bug fixes
- docs: Documentation changes
- style: Styling and formatting changes
- refactor: Code improvements
- test: Test-related changes
- chore: Maintenance and configuration changes

Commit messages should be short, meaningful and written in lowercase descriptions.

Examples:

- feat: create dashboard layout
- fix: correct login validation
- docs: update project overview
- chore: update dependencies

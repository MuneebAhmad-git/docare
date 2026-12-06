# DoCare Database Schema

Implemented in Supabase (PostgreSQL). Table names follow the project ERD.
`users.auth_id` references `auth.users.id` in Supabase.

## ER diagram

```mermaid
erDiagram
  users ||--o{ workouts : logs
  users ||--o{ meals : logs
  users ||--o{ health_records : owns
  users ||--o{ sleep_logs : logs
  users ||--o{ water_logs : logs
  users ||--o{ activity_log : logs
  users ||--o{ ai_interactions : has
  workouts ||--o{ exercises : contains
  users ||--o{ workout_plan : plans
  users ||--o{ api_usage : uses
  users ||--o{ feedback : sends

  users {
    uuid user_id PK
    uuid auth_id UK
    text full_name
    date date_of_birth
    text email UK
    boolean share_data_with_ai
    timestamptz created_at
  }
  workouts {
    bigint workout_id PK
    uuid user_id FK
    date workout_date
    int duration_minutes
    text notes
  }
  exercises {
    bigint exercise_id PK
    bigint workout_id FK
    text exercise_name
    int sets
    int repetitions
    numeric weight_kg
  }
  meals {
    bigint meal_id PK
    uuid user_id FK
    text description
    text meal_type
    timestamptz meal_datetime
    int calories
    numeric protein_g
    numeric carbs_g
    numeric fat_g
  }
  health_records {
    bigint record_id PK
    uuid user_id FK
    text record_type
    text title
    text description
    date record_date
  }
  sleep_logs {
    bigint sleep_id PK
    uuid user_id FK
    timestamptz sleep_start
    timestamptz sleep_end
    text notes
  }
  water_logs {
    bigint water_log_id PK
    uuid user_id FK
    int amount_ml
    timestamptz logged_at
  }
  activity_log {
    bigint activity_id PK
    uuid user_id FK
    date activity_date
    int steps
    int walking_minutes
  }
  ai_interactions {
    bigint interaction_id PK
    uuid user_id FK
    text user_message
    text assistant_response
    timestamptz created_at
  }
    workout_plan {
    bigint plan_id PK
    uuid user_id FK
    int day_of_week
    text focus
    text_array exercises
  }
  api_usage {
    bigint id PK
    uuid user_id FK
    text kind
    timestamptz created_at
  }
  feedback {
    bigint feedback_id PK
    uuid user_id FK
    text kind
    text message
    text page
    timestamptz created_at
  }
```

## Security

- Row Level Security is enabled on every table.
- Users can only read and write their own rows. `exercises` is checked through its parent workout.
- A trigger creates the `users` row automatically when someone signs up.
- `share_data_with_ai` defaults to false. When true, the AI assistant receives a 7-day summary. `health_records` is never sent to the AI.
- `workout_plan` holds one row per user per weekday (1 = Monday). The AI assistant reads it only when sharing is on.
- `api_usage` is written only by the `use_quota` database function, which rate-limits AI chat, voice and feedback. Users can read their own rows but cannot change them.
- `feedback` is insert-and-read-own; it is reviewed by the owner in the Supabase dashboard.
- Deleting a user removes all of their rows (every table cascades from `users`).

## Notes

- The original `ERD.md` is the preliminary design. This file reflects what is implemented.
- Secrets (Supabase keys, AI API key) live in `.env.local` and are never committed. See `.env.example`.
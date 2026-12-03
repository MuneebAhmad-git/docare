
# Docare – Database Design (ERD)

## Overview

The database will be built using Supabase PostgreSQL.

It will store user profiles, health activities, records and AI assistant conversations.

The following nine tables are the initial planned database structure.

## Database Tables

### 1. profiles
Stores basic information about registered users.

### 2. workouts
Stores workout activities, duration and other exercise-related information.

### 3. sleep_logs
Stores users' sleep records and duration.

### 4. water_logs
Tracks daily water consumption.

### 5. nutrition_logs
Stores meal and nutrition information.

### 6. health_records
Stores personal health records.

### 7. health_goals
Stores goals users set for their health and wellness.

### 8. ai_conversations
Stores conversations started with the AI assistant.

### 9. ai_messages
Stores individual messages belonging to AI conversations.

## Table Relationships

- Each profile belongs to one authenticated user.
- One user can have multiple workout records.
- One user can have multiple sleep records.
- One user can have multiple water records.
- One user can have multiple nutrition records.
- One user can have multiple health records.
- One user can have multiple health goals.
- One user can have multiple AI conversations.
- Each AI conversation can contain multiple messages.

## Security and Privacy

Since Docare handles personal health information, database security is important.

We will use Supabase Row Level Security (RLS) to make sure users can only access their own records.

## Important Note

This document describes the initial database plan. The final table columns, data types, foreign keys and relationships will be confirmed before writing the SQL migrations.

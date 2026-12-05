export const exerciseGroups = [
  { group: "Chest", items: ["Bench Press", "Incline Dumbbell Press", "Push-ups", "Chest Fly", "Cable Crossover"] },
  { group: "Back", items: ["Pull-ups", "Lat Pulldown", "Barbell Row", "Seated Cable Row", "Deadlift"] },
  { group: "Legs", items: ["Squat", "Leg Press", "Lunges", "Romanian Deadlift", "Leg Curl", "Calf Raise"] },
  { group: "Shoulders", items: ["Overhead Press", "Lateral Raise", "Front Raise", "Face Pull", "Shrugs"] },
  { group: "Arms", items: ["Bicep Curl", "Hammer Curl", "Tricep Pushdown", "Skull Crushers", "Dips"] },
  { group: "Core", items: ["Plank", "Crunches", "Leg Raises", "Russian Twist", "Cable Crunch"] },
  { group: "Cardio", items: ["Running", "Cycling", "Jump Rope", "Rowing Machine", "Swimming", "Walking"] },
];

export const muscleGroups = exerciseGroups.map((g) => g.group);
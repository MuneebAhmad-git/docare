import { LayoutDashboard, ClipboardList, Dumbbell, Apple, Moon, Activity, Bot, Settings, CalendarDays } from "lucide-react";

export const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/health-records", label: "Health Records", icon: ClipboardList },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/plan", label: "Weekly Plan", icon: CalendarDays },
  { href: "/nutrition", label: "Nutrition", icon: Apple },
  { href: "/sleep", label: "Sleep", icon: Moon },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/ai-assistant", label: "AI Assistant", icon: Bot },
  { href: "/settings", label: "Settings", icon: Settings },
];
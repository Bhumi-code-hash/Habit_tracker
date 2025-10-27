import { Models } from "react-native-appwrite";

export interface Habit extends Models.Document {
    $id: string; // ID of the user who owns the habit
    habitName: string; // Name of the habit
    description?: string | null; // Optional description of the habit
    startDate: string; // ISO date string for when the habit starts
    endDate?: string | null; // Optional ISO date string for when the habit ends
    frequency: 'daily' | 'weekly' | 'monthly'; // Frequency of the habit
    isActive: boolean; // Whether the habit is currently active
    createdAt: string; // ISO date string for when the habit was created
    updatedAt: string; // ISO date string for when the habit was last updated
    streakCount: number; // Number of times the habit has been completed consecutively
}

export interface HabitCompletion extends Models.Document {
    $id: string; // ID of the completion record
    habitId: string; // ID of the habit that was completed
    userId: string; // ID of the user who completed the habit
    completionDate: string; // ISO date string for when the habit was completed
    success: boolean; // Whether the habit completion was successful
    createdAt: string; // ISO date string for when the completion record was created
}
import { StyleSheet, Text, View } from 'react-native'
import React, { useState } from 'react'
import { Button, SegmentedButtons, TextInput, useTheme } from 'react-native-paper'
import { useAuth } from '@/lib/auth-context';
import { DATABASEID, databases, HABITSCOLLECTIONID } from '@/lib/appwrite';
import { ID } from 'react-native-appwrite';
import { useRouter } from 'expo-router';

const frequencyOptions = [
    'daily', 'weekly', 'monthly'
];

type Frequency = (typeof frequencyOptions)[number];

export default function AddHabitScreen() {
    const [frequency, setFrequency] = useState<Frequency>("daily");
    const [title, setTitle] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [error, setError] = useState<string>("");
    const { user } = useAuth();
    const router = useRouter();
    const theme = useTheme()

    const handleSubmit = async () => {
        if (!user) return;
        try {
            await databases.createDocument(
                DATABASEID,
                HABITSCOLLECTIONID,
                ID.unique(),
                {
                    userId: user.$id,
                    habitName: title, // Matches the schema field name
                    description: description || null, // Provide a default value if empty
                    startDate: new Date().toISOString(), // Correct field name
                    //endDate: null, // Correct field name, explicitly set to null
                    frequency, // Matches the schema field name
                    isActive: true, // Optional field, ensure it's allowed in your schema
                    streakCount: 0 // Optional field, ensure it's allowed in your schema
                }
            );

            setTitle('');
            setDescription('');
            router.back();


        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
                return;
            }
            setError("Error creating habit");
        }
    };

    return (
        <View style={styles.container}>
            <TextInput label="Habit Name" mode='outlined' value={title} onChangeText={setTitle} style={styles.input} />
            <TextInput label="Description" mode='outlined' value={description} onChangeText={setDescription} style={styles.input} multiline numberOfLines={3} />

            <View style={styles.frequencyContainer}>
                <SegmentedButtons
                    value={frequency}
                    onValueChange={(value) => setFrequency(value as Frequency)}

                    buttons={frequencyOptions.map(Option => ({ label: Option.charAt(0).toUpperCase() + Option.slice(1), value: Option }))} />
            </View>
            <Button mode='contained' disabled={!title || !description} onPress={handleSubmit}>Add Habit</Button>
            {error ? <Text style={{ color: theme.colors.error }}>{error}</Text> : null}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
    },
    input:
    {
        marginBottom: 16
    },
    frequencyContainer:
    {
        marginBottom: 24
    },

})
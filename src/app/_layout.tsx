
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { initializeDatabase } from '../db/database';

export default function RootLayout() {
    return (
        <SQLiteProvider
            databaseName="expenseTracker.db"
            onInit={initializeDatabase}
        >
            <Stack>
                <Stack.Screen
                    name="index"
                    options={{
                        title: 'Expense Tracker',
                        headerShown: true,
                    }}
                />
            </Stack>
        </SQLiteProvider>
    );
}

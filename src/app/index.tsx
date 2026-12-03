
import React, { useCallback, useEffect, useState } from 'react';

import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Alert,
    ScrollView,
    Keyboard,
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';

import {
    Expense,
    CATEGORIES,
    addExpense,
    getFilteredExpenses,
    updateExpense,
    deleteExpense,
    getFilteredTotal,
} from '../db/database';

const FILTER_OPTIONS = ['All', ...CATEGORIES];

export default function ExpenseTrackerScreen() {

    const db = useSQLiteContext();

    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [total, setTotal] = useState(0);

    const [editingID, setEditingID] = useState<number | null>(null);

    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');

    const [selectedFilter, setSelectedFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    // Load expenses and total
    const loadData = useCallback(async () => {
        try {
            const data = await getFilteredExpenses(
                db,
                selectedFilter,
                searchQuery
            );

            const sum = await getFilteredTotal(
                db,
                selectedFilter,
                searchQuery
            );

            setExpenses(data);
            setTotal(sum);

        } catch (error) {
            console.log('Database error:', error);
            Alert.alert('Error', 'Unable to load expenses.');
        }
    }, [db, selectedFilter, searchQuery]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Reset input fields
    const resetForm = () => {
        setEditingID(null);
        setTitle('');
        setAmount('');
        setCategory('Food');
    };

    // Add or update expense
    const handleSave = async () => {

        const parsedAmount = Number(amount);

        if (
            !title.trim() ||
            !amount.trim() ||
            !Number.isFinite(parsedAmount) ||
            parsedAmount <= 0
        ) {
            Alert.alert(
                'Invalid Input',
                'Please enter a valid title and amount.'
            );
            return;
        }

        try {
            if (editingID !== null) {

                await updateExpense(
                    db,
                    editingID,
                    title,
                    parsedAmount,
                    category
                );

            } else {

                await addExpense(
                    db,
                    title,
                    parsedAmount,
                    category
                );
            }

            resetForm();
            Keyboard.dismiss();
            await loadData();

        } catch (error) {
            console.log('Save error:', error);
            Alert.alert('Error', 'Unable to save expense.');
        }
    };

    // Select expense for editing
    const handleStartEdit = (item: Expense) => {

        setEditingID(item.id);
        setTitle(item.title);
        setAmount(item.amount.toString());
        setCategory(item.category);
    };

    // Delete expense
    const handleDelete = (id: number) => {

        Alert.alert(
            'Delete Expense',
            'Are you sure you want to delete this expense?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteExpense(db, id);

                            if (editingID === id) {
                                resetForm();
                            }

                            await loadData();

                        } catch (error) {
                            Alert.alert(
                                'Error',
                                'Unable to delete expense.'
                            );
                        }
                    },
                },
            ]
        );
    };

    return (

        <View style={styles.container}>

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Expense Tracker</Text>
                <Text style={styles.headerIcon}>⚙</Text>
            </View>

            {/* Summary Card */}
            <View style={styles.summaryCard}>

                <Text style={styles.summaryLabel}>
                    {selectedFilter === 'All'
                        ? 'Total Spent'
                        : `${selectedFilter} Total`}
                </Text>

                <Text style={styles.summaryAmount}>
                    Rs. {total.toFixed(2)}
                </Text>

            </View>

            {/* Expense Form */}
            <View style={styles.form}>

                <Text style={styles.formTitle}>
                    {editingID !== null
                        ? 'Edit Expense'
                        : 'New Expense'}
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Expense title (Lunch)"
                    value={title}
                    onChangeText={setTitle}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Amount (450)"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="decimal-pad"
                />

                {/* Category Selection */}
                <View style={styles.categoryRow}>

                    {CATEGORIES.map((cat) => (

                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.chip,
                                category === cat && styles.chipActive,
                            ]}
                            onPress={() => setCategory(cat)}
                        >
                            <Text
                                style={[
                                    styles.chipText,
                                    category === cat &&
                                        styles.chipTextActive,
                                ]}
                            >
                                {cat}
                            </Text>

                        </TouchableOpacity>

                    ))}

                </View>

                {/* Form Buttons */}
                <View style={styles.formButtonRow}>

                    <TouchableOpacity
                        style={[
                            styles.addButton,
                            editingID !== null && styles.updateButton,
                        ]}
                        onPress={handleSave}
                    >
                        <Text style={styles.addButtonText}>
                            {editingID !== null
                                ? 'Update Expense'
                                : '+ Add Expense'}
                        </Text>
                    </TouchableOpacity>

                    {editingID !== null && (

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={resetForm}
                        >
                            <Text style={styles.cancelButtonText}>
                                Cancel
                            </Text>
                        </TouchableOpacity>

                    )}

                </View>

            </View>

            {/* Search */}
            <TextInput
                style={styles.searchInput}
                placeholder="Search expenses by title..."
                value={searchQuery}
                onChangeText={setSearchQuery}
            />

            {/* Category Filters */}
            <View style={styles.filterContainer}>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                >

                    {FILTER_OPTIONS.map((filter) => (

                        <TouchableOpacity
                            key={filter}
                            style={[
                                styles.filterChip,
                                selectedFilter === filter &&
                                    styles.filterChipActive,
                            ]}
                            onPress={() => setSelectedFilter(filter)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    selectedFilter === filter &&
                                        styles.filterTextActive,
                                ]}
                            >
                                {filter}
                            </Text>

                        </TouchableOpacity>

                    ))}

                </ScrollView>

            </View>

            {/* Expense List */}
            <FlatList
                data={expenses}
                keyExtractor={(item) => item.id.toString()}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.listContent}

                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        No matching expenses found.
                    </Text>
                }

                renderItem={({ item }) => (

                    <TouchableOpacity
                        style={[
                            styles.card,
                            editingID === item.id &&
                                styles.cardEditing,
                        ]}
                        onPress={() => handleStartEdit(item)}
                        activeOpacity={0.7}
                    >

                        <View style={styles.cardLeft}>

                            <Text style={styles.cardTitle}>
                                {item.title}
                            </Text>

                            <Text style={styles.cardMeta}>
                                {item.category} · {item.date}
                            </Text>

                        </View>

                        <View style={styles.cardRight}>

                            <Text style={styles.cardAmount}>
                                Rs. {item.amount.toFixed(2)}
                            </Text>

                            <TouchableOpacity
                                onPress={() => handleDelete(item.id)}
                            >
                                <Text style={styles.deleteText}>
                                    Delete
                                </Text>
                            </TouchableOpacity>

                        </View>

                    </TouchableOpacity>

                )}
            />

        </View>
    );
}


// Styles
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F4F5FA',
        paddingHorizontal: 15,
        paddingTop: 35,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#222222',
    },

    headerIcon: {
        fontSize: 21,
        color: '#FFFFFF',
        backgroundColor: '#B8BDC4',
        width: 32,
        height: 32,
        textAlign: 'center',
        textAlignVertical: 'center',
        borderRadius: 20,
        overflow: 'hidden',
    },

    summaryCard: {
        backgroundColor: '#202B40',
        padding: 14,
        borderRadius: 10,
        marginBottom: 14,
    },

    summaryLabel: {
        color: '#AEB9CA',
        fontSize: 11,
        marginBottom: 3,
    },

    summaryAmount: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold',
    },

    form: {
        marginBottom: 12,
    },

    formTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#333333',
        marginBottom: 7,
    },

    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E6E7EB',
        borderRadius: 7,
        height: 36,
        paddingHorizontal: 10,
        fontSize: 12,
        marginBottom: 7,
    },

    categoryRow: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 8,
    },

    chip: {
        backgroundColor: '#E5E7EB',
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 15,
    },

    chipActive: {
        backgroundColor: '#2563EB',
    },

    chipText: {
        fontSize: 10,
        color: '#333333',
    },

    chipTextActive: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },

    formButtonRow: {
        flexDirection: 'row',
        gap: 7,
    },

    addButton: {
        flex: 1,
        backgroundColor: '#2563EB',
        paddingVertical: 10,
        borderRadius: 7,
        alignItems: 'center',
    },

    updateButton: {
        backgroundColor: '#059669',
    },

    addButtonText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },

    cancelButton: {
        backgroundColor: '#E5E7EB',
        paddingHorizontal: 13,
        justifyContent: 'center',
        borderRadius: 7,
    },

    cancelButtonText: {
        color: '#333333',
        fontSize: 11,
    },

    searchInput: {
        height: 35,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 7,
        paddingHorizontal: 10,
        fontSize: 11,
        marginBottom: 9,
    },

    filterContainer: {
        marginBottom: 10,
    },

    filterChip: {
        backgroundColor: '#E5E7EB',
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 15,
        marginRight: 6,
    },

    filterChipActive: {
        backgroundColor: '#172033',
    },

    filterText: {
        color: '#333333',
        fontSize: 10,
    },

    filterTextActive: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },

    listContent: {
        paddingBottom: 20,
    },

    emptyText: {
        textAlign: 'center',
        color: '#9298A3',
        fontSize: 11,
        marginTop: 20,
    },

    card: {
        backgroundColor: '#FFFFFF',
        padding: 11,
        borderRadius: 8,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },

    cardEditing: {
        borderColor: '#2563EB',
        borderWidth: 1.5,
    },

    cardLeft: {
        flex: 1,
    },

    cardTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#252525',
        marginBottom: 3,
    },

    cardMeta: {
        fontSize: 9,
        color: '#9298A3',
    },

    cardRight: {
        alignItems: 'flex-end',
    },

    cardAmount: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#222222',
        marginBottom: 3,
    },

    deleteText: {
        fontSize: 9,
        color: '#DC2626',
    },

});

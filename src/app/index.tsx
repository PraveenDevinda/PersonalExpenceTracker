import React, {useEffect, useState, useCallback} from "react";
import { Text, View, StyleSheet, TextInput, TouchableOpacity, FlatList, Alert, ScrollView } from "react-native";
import {useSQLiteContext} from 'expo-sqlite';
import {addExpence, getFilteredExpences, updateExpences, deleteExpences, getFilteredTotal,} from '../db/database';

const CATEGORIES = ['Food', 'Transport', 'Bills', 'Other'];
const FILTER_OPTIONS = ['All', ...CATEGORIES];

export default function ExpenceTrackerScreen(){
    const db = useSQLiteContext();

    const [expences, setExpences] = useState<{
        id: Number;
        title : String;
        amount : Number;
        category : String;
        date : String;
    }[]>([]);
    const [total, setTotal] = useState(0);

    const [editingID, setEditingID] = useState<number | null>(null);
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');

    const [selectedFilter, setSelectedFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    const loadData = useCallback(async () => {
        const data await getFilteredExpences(db, selectedFilter, searchQuery);
        const sum = await getFilteredTotal(db, selectedFilter, searchQuery);
        setExpences(data);
        setTotal(sum);
    }, [db, selectedFilter, searchQuery]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const resetForm = () => {
        setEditingID(null);
        setTitle('');
        setAmount('');
        setCategory('Food');
    };

    const handleSave = async () => {
        const parsedAmount = parseFloat(amount);+
        if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0) {
            Alert.alert('Invalid Input', 'Please enter a valid title and amount.');
            return;
        }

        if (editingID !== null) {
            await updateExpences(db, editingID, title.trim(), parsedAmount, category);
        } else {
            await addExpence(db, title.trim(), parsedAmount, category);
        }
        resetForm();
        await loadData();
    };

    const handleStartEdit = (item: {
        id: Number;
        title : String;
        amount : Number;
        category : String;
    }) => {
        setEditingID(item.id);
        setTitle(item.title);
        setAmount(item.amount.toString());
        setCategory(item.category);
    };

    const handleDelete = async (id: Number) => {
        await deleteExpences(db, id);
        if(editingID === id) {
            resetForm();
        }
        await loadData();
    };

    return (
        <View style={styles.container}>
            <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>
                    {selectedFilter === 'All' ? 'Total Spent' : `${selectedFilter} Total`}:
                </Text>
                <Text style={styles.summaryAmount}>Rs. {total.toFixed(2)}</Text>
            </View>

            <View style={styles.form}>
                <Text style={styles.formTitle}>
                    {editingID !== null ? 'Edit Expence' : 'New Expence'}
                </Text>
                <TextInput
                    style={styles.input}
                    placeholder="Expence title (Lunch)"
                    value={title}
                    onChangeText={setTitle}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Amount (450)"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                />
                
                <View style={styles.categoryRow}>
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[Styles.chip, category === cat && styles.chipActive]}
                            onPress={() => setCategory(cat)}
                            >
                                <Text
                                style={[
                                    styles.chipText,
                                    category === cat && styles.chipTextActive,
                                ]}
                                >{cat}</Text>
                            </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.formButtonRow}>
                    <TouchableOpacity 
                    style={[styles.addButton, editingID !== null && styles.updateButton]}
                ]}
                onPress={handleSave}>
                    <Text style={styles.addButtonText}>
                        {editingID !== null ? 'Update Expences' : '+ Add Expences'}
                    </Text>
                </TouchableOpacity>
                {editingID !== null && (
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={resetForm}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                )}
            </View>
            </View>

            <TextInput
                style={styles.searchInput}
                placeholder="Search expences by title..."
                value={searchQuery}
                onChangeText={setSearchQuery}
            />

            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {FILTER_OPTIONS.map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            style={[
                                styles.filterChip,
                                selectedFilter === filter && styles.filterChipActive,
                            ]}>

                                {filter}
                                </Text>
                            </TouchableOpacity>
                        ))}
                        </ScrollView>
                    </View>

            <FlatList
                data={expences}
                keyExtractor={(item) => item.id.toString()}
                ListEmptyComponent={
                    <Text style={StyleSheet.emptyText}>No maatching expences found.</Text>
                }

                renderItem={({item}) => (
                    <TouchableOpacity
                        style={styles.card,
                            edditingID === item.id && styles.cardEditing,]}
                            onPress={() => handleStartEdit(item)} activeOpacity={0.7}>

                                <View>
                                    <Text style={styles.cardTitle}>{item.title}</Text>
                                    <Text style={styles.cardMeta}>
                                        {item.category} . {item.date} </Text>
                                </View>

                                <View style={styles.cardRight}>
                                    <Text style={styles.cardAmount}>Rs. {item.amount.toFixed(2)}</Text>
                                    <TouchableOpacity onPress ={() => handleDelete(item.id)}>
                                        <Text style={styles.deleteText}>Delete</Text>
                                    </TouchableOpacity>
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                );
                        }
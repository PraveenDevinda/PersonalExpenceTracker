import React, {useEffect, useState, useCallback} from "react";
import { Text, View, StyleSheet, TextInput, TouchableOpacity, FlatList, Alert, ScrollView } from "react-native";
import {useSQLiteContext} from 'expo-sqlite';
import {addExpence, getFilteredExences, updateExpences, deleteExpences, getFilteredTotal,} from '../db/database';


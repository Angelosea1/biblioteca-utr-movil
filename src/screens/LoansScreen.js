import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../services/api';

// Pantalla 05: Mis préstamos (A3) conectado a GET /api/loans/books
const LoansScreen = ({ onUnauthorized }) => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const loadLoans = async () => {
        try {
          const data = await apiRequest('/api/loans/books', {}, onUnauthorized);
          if (active) setLoans(Array.isArray(data) ? data : []);
        } catch (error) {
          if (active) Alert.alert('Error', error.message);
        } finally {
          if (active) setLoading(false);
        }
      };

      loadLoans();
      return () => { active = false; };
    }, [onUnauthorized])
  );

  const renderLoanItem = ({ item }) => {
    const isReturned = item.estatus === 'DEVUELTO';

    return (
      <View style={styles.loanCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.bookTitle}>{item.libro}</Text>
          <Text style={[styles.statusBadge, isReturned ? styles.statusReturned : styles.statusBorrowed]}>
            {item.estatus}
          </Text>
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateLabelGroup}>
            <Ionicons name="calendar-outline" size={14} color="#64748B" />
            <Text style={styles.dateLabel}>Fecha de préstamo</Text>
          </View>
          <Text style={styles.dateValue}>{item.fechaPrestamo}</Text>
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateLabelGroup}>
            <Ionicons name="time-outline" size={14} color="#64748B" />
            <Text style={styles.dateLabel}>Fecha límite</Text>
          </View>
          <Text style={styles.dateValue}>{item.fechaDevolucionEstimada}</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color="#0F2557" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <FlatList
        data={loans}
        keyExtractor={(item) => String(item.loanId)}
        renderItem={renderLoanItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>Aún no tienes préstamos registrados.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  listContent: { padding: 16 },
  emptyText: { textAlign: 'center', color: '#64748B', marginTop: 32, fontSize: 14 },
  loanCard: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  bookTitle: { fontSize: 15, fontWeight: 'bold', color: '#0F172A', flex: 1, marginRight: 8 },
  statusBadge: { fontSize: 10, fontWeight: 'bold', letterSpacing: 0.3 },
  statusBorrowed: { color: '#1E40AF' },
  statusReturned: { color: '#16A34A' },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  dateLabelGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dateLabel: { fontSize: 12, color: '#64748B' },
  dateValue: { fontSize: 12, fontWeight: 'bold', color: '#0F172A' },
});

export default LoansScreen;

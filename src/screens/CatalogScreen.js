import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Modal, ActivityIndicator, Alert, StyleSheet, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../services/api';

// Pantalla 03: Catálogo (A1) + Modal 04: Solicitud de préstamo (A2)
const CatalogScreen = ({ onUnauthorized }) => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState(['Todas']);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [selectedBook, setSelectedBook] = useState(null);
  const [returnDate, setReturnDate] = useState('2026-12-02');
  const [submitting, setSubmitting] = useState(false);

  const loadCatalog = useCallback(async () => {
    try {
      const [booksData, catsData] = await Promise.all([
        apiRequest('/api/books', {}, onUnauthorized),
        apiRequest('/api/books/categories', {}, onUnauthorized),
      ]);
      setBooks(Array.isArray(booksData) ? booksData : []);
      setCategories(['Todas', ...(Array.isArray(catsData) ? catsData : [])]);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleOpenModal = (book) => {
    setSelectedBook(book);
    setReturnDate('2026-12-02');
  };

  // Envía POST /api/loans/books y actualiza el catálogo desde el servidor
  const handleConfirmLoan = async () => {
    if (!returnDate.trim()) {
      Alert.alert('Fecha requerida', 'Ingresa la fecha en formato YYYY-MM-DD (ej. 2026-12-02).');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(
        '/api/loans/books',
        {
          method: 'POST',
          body: JSON.stringify({
            bookId: selectedBook.id,
            fechaDevolucionEstimada: returnDate.trim(),
          }),
        },
        onUnauthorized
      );

      Alert.alert('Préstamo confirmado', `Se registró tu préstamo de "${selectedBook.titulo}".`);
      setSelectedBook(null);
      loadCatalog();
    } catch (error) {
      Alert.alert('No se pudo solicitar', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Filtra en pantalla por categoría y texto (título, autor o ISBN)
  const filteredBooks = books.filter((b) => {
    const matchCategory = category === 'Todas' || b.categoria?.toLowerCase() === category.toLowerCase();
    const text = search.trim().toLowerCase();
    const matchSearch =
      !text ||
      b.titulo?.toLowerCase().includes(text) ||
      b.autor?.toLowerCase().includes(text) ||
      b.isbn?.toLowerCase().includes(text);
    return matchCategory && matchSearch;
  });

  const renderBook = ({ item }) => {
    const available = item.stockDisponible > 0;
    return (
      <View style={styles.card}>
        <Text style={styles.isbn}>ISBN {item.isbn}</Text>
        <Text style={styles.bookTitle}>{item.titulo}</Text>
        <Text style={styles.author}>{item.autor}</Text>
        <Text style={styles.catLabel}>{(item.categoria || '').toUpperCase()}</Text>

        <View style={styles.cardFooter}>
          <Text style={[styles.stock, available ? styles.stockOk : styles.stockOut]}>
            {available ? `STOCK: ${item.stockDisponible}` : 'AGOTADO'}
          </Text>
          <TouchableOpacity
            style={[styles.reqBtn, !available && styles.reqBtnOff]}
            onPress={() => handleOpenModal(item)}
            disabled={!available}
          >
            <Text style={[styles.reqBtnText, !available && styles.reqBtnTextOff]}>Solicitar Préstamo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F2557" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.headerControls}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por título o autor"
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderBook}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No se encontraron libros.</Text>}
      />

      <Modal visible={selectedBook !== null} transparent animationType="none" onRequestClose={() => setSelectedBook(null)}>
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Solicitar préstamo</Text>

            {selectedBook && (
              <View style={styles.summaryBox}>
                <Text style={styles.isbn}>ISBN {selectedBook.isbn}</Text>
                <Text style={styles.bookTitle}>{selectedBook.titulo}</Text>
                <Text style={styles.author}>{selectedBook.autor}</Text>
              </View>
            )}

            <Text style={styles.label}>Fecha de devolución estimada (AAAA-MM-DD)</Text>
            <View style={styles.dateBox}>
              <Ionicons name="calendar-outline" size={18} color="#475569" />
              <TextInput
                style={styles.searchInput}
                value={returnDate}
                onChangeText={setReturnDate}
                placeholder="2026-12-02"
              />
            </View>

            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmLoan} disabled={submitting}>
              <Text style={styles.reqBtnText}>{submitting ? 'Enviando...' : 'Confirmar préstamo'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedBook(null)} disabled={submitting}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  headerControls: { padding: 16, paddingBottom: 8 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, paddingHorizontal: 12, height: 42, marginBottom: 10 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: '#0F172A' },
  chipsRow: { flexDirection: 'row', gap: 8 },
  chip: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { backgroundColor: '#C8102E', borderColor: '#C8102E' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#FFFFFF' },
  list: { padding: 16, paddingTop: 6 },
  empty: { textAlign: 'center', color: '#64748B', marginTop: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  isbn: { fontSize: 10, color: '#94A3B8', marginBottom: 3 },
  bookTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A' },
  author: { fontSize: 12, color: '#64748B', marginBottom: 6 },
  catLabel: { fontSize: 10, fontWeight: 'bold', color: '#1E40AF', marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stock: { fontSize: 11, fontWeight: 'bold' },
  stockOk: { color: '#16A34A' },
  stockOut: { color: '#991B1B' },
  reqBtn: { backgroundColor: '#C8102E', paddingVertical: 10, paddingHorizontal: 22, borderRadius: 6, minWidth: 170, alignItems: 'center' },
  reqBtnOff: { backgroundColor: '#DCE3EC' },
  reqBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  reqBtnTextOff: { color: '#94A3B8' },
  overlay: { flex: 1, backgroundColor: 'rgba(15, 37, 87, 0.55)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F2557', marginBottom: 12 },
  summaryBox: { backgroundColor: '#EEF2FF', borderRadius: 8, padding: 12, marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: '#1E293B', marginBottom: 6 },
  dateBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, paddingHorizontal: 12, height: 42, marginBottom: 14 },
  confirmBtn: { backgroundColor: '#C8102E', borderRadius: 8, paddingVertical: 13, alignItems: 'center', marginBottom: 10 },
  cancelBtn: { borderWidth: 1, borderColor: '#1E3A8A', borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  cancelText: { color: '#0F2557', fontSize: 13, fontWeight: '600' },
});

export default CatalogScreen;

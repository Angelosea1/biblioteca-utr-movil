import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { apiRequest } from '../services/api';

// Pantalla 02: Registro conectado a POST /api/auth/register (siempre crea rol USER)
const RegisterScreen = ({ navigation }) => {
  const [nombre, setNombre] = useState('');
  const [matricula, setMatricula] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!nombre.trim() || !matricula.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Campos requeridos', 'Completa todos los campos para crear tu cuenta.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nombre: nombre.trim(),
          matricula: matricula.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      Alert.alert('Cuenta creada', 'Tu registro fue exitoso. Ahora puedes iniciar sesión.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (error) {
      Alert.alert('Error al registrar', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <StatusBar style="light" />

      <View style={styles.card}>
        <Text style={styles.label}>Nombre completo</Text>
        <TextInput style={styles.input} placeholder="Ana Pérez López" placeholderTextColor="#94A3B8" value={nombre} onChangeText={setNombre} />

        <Text style={styles.label}>Matrícula</Text>
        <TextInput style={styles.input} placeholder="UTR-2024-001" placeholderTextColor="#94A3B8" value={matricula} onChangeText={setMatricula} autoCapitalize="characters" />

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput style={styles.input} placeholder="tucorreo@utr.edu.mx" placeholderTextColor="#94A3B8" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput style={styles.input} placeholder="••••••••" placeholderTextColor="#94A3B8" value={password} onChangeText={setPassword} secureTextEntry />

        <Text style={styles.label}>Confirmar contraseña</Text>
        <TextInput style={styles.input} placeholder="••••••••" placeholderTextColor="#94A3B8" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Creando cuenta...' : 'Crear cuenta'}</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Inicia sesión</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  label: { fontSize: 12, fontWeight: '600', color: '#1E293B', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 11, fontSize: 14, color: '#0F172A', marginBottom: 14 },
  button: { backgroundColor: '#C8102E', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { fontSize: 12, color: '#64748B' },
  link: { fontSize: 12, fontWeight: 'bold', color: '#C8102E' },
});

export default RegisterScreen;

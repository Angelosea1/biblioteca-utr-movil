import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, Alert, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import { apiRequest, SESSION_KEY } from '../services/api';

// Pantalla 01: Inicio de sesión conectado a POST /api/auth/login
const LoginScreen = ({ navigation, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Campos incompletos', 'Ingresa tu correo institucional y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const sessionData = JSON.stringify({ token: data.token, user: data.user });
      await SecureStore.setItemAsync(SESSION_KEY, sessionData);
      onLoginSuccess(sessionData);
    } catch (error) {
      Alert.alert('No se pudo iniciar sesión', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <StatusBar style="light" />

      <View style={styles.hero}>
        <Image source={require('../../assets/logo-utr.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.brand}>BIBLIOTECA UTR</Text>
        <Text style={styles.subtitle}>Universidad Tecnológica El Retoño</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.title}>Iniciar sesión</Text>

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={styles.input}
          placeholder="tucorreo@utr.edu.mx"
          placeholderTextColor="#94A3B8"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#94A3B8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Ingresando...' : 'Iniciar sesión'}</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>¿No tienes cuenta? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}>Regístrate</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { flexGrow: 1 },
  hero: { backgroundColor: '#0F2557', minHeight: 330, justifyContent: 'center', alignItems: 'center', paddingTop: 50, paddingBottom: 32 },
  logo: { width: 86, height: 86, marginBottom: 14 },
  brand: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { color: '#CBD5E1', fontSize: 12 },
  form: { padding: 24 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#0F2557', marginBottom: 18 },
  label: { fontSize: 12, fontWeight: '600', color: '#1E293B', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 12, fontSize: 14, color: '#0F172A', marginBottom: 14 },
  button: { backgroundColor: '#C8102E', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  footerText: { fontSize: 12, color: '#64748B' },
  link: { fontSize: 12, fontWeight: 'bold', color: '#C8102E' },
});

export default LoginScreen;

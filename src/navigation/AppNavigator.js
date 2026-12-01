import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import CatalogScreen from '../screens/CatalogScreen';
import LoansScreen from '../screens/LoansScreen';
import { apiRequest, SESSION_KEY } from '../services/api';

const AuthStack = createStackNavigator();
const RootStack = createStackNavigator();
const Tab = createBottomTabNavigator();

// 1. Navegador del Módulo Auth (Login y Registro)
const AuthNavigator = ({ onLoginSuccess }) => (
  <AuthStack.Navigator
    screenOptions={{
      animation: 'none',
      headerStyle: { backgroundColor: '#0F2557', elevation: 0, shadowOpacity: 0 },
      headerTintColor: '#FFFFFF',
      headerTitleStyle: { fontWeight: 'bold', fontSize: 16 },
      headerTitleAlign: 'left',
    }}
  >
    <AuthStack.Screen name="Login" options={{ headerShown: false }}>
      {(props) => <LoginScreen {...props} onLoginSuccess={onLoginSuccess} />}
    </AuthStack.Screen>
    <AuthStack.Screen name="Register" component={RegisterScreen} options={{ title: 'Crear cuenta' }} />
  </AuthStack.Navigator>
);

// 2. Vistas de Usuario del Proyecto A (Catálogo A1/A2 y Mis Préstamos A3)
const MainTabs = ({ onLogout }) => {
  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Deseas cerrar tu sesión en Biblioteca UTR?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: async () => {
          await SecureStore.deleteItemAsync(SESSION_KEY);
          onLogout();
        },
      },
    ]);
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#0F2557', elevation: 0, shadowOpacity: 0 },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: 'bold', fontSize: 16 },
        headerTitleAlign: 'left',
        headerRight: () => (
          <TouchableOpacity onPress={handleLogout} style={styles.logoutIconButton}>
            <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        ),
        tabBarActiveTintColor: '#C8102E',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: { backgroundColor: '#FFFFFF', borderTopColor: '#E2E8F0', height: 60, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const iconName = route.name === 'Catálogo' ? (focused ? 'book' : 'book-outline') : (focused ? 'time' : 'time-outline');
          return <Ionicons name={iconName} size={size ?? 20} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Catálogo" options={{ title: 'Catálogo', tabBarLabel: 'Catálogo' }}>
        {(props) => <CatalogScreen {...props} onUnauthorized={onLogout} />}
      </Tab.Screen>

      <Tab.Screen name="Préstamos" options={{ title: 'Mis préstamos', tabBarLabel: 'Préstamos' }}>
        {(props) => <LoansScreen {...props} onUnauthorized={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

// 3. Orquestador Raíz: valida sesión existente contra GET /api/auth/me
const AppNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const stored = await SecureStore.getItemAsync(SESSION_KEY);
        if (stored) {
          await apiRequest('/api/auth/me');
          setUserToken(stored);
        }
      } catch (e) {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        setUserToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.splashContainer}>
        <ActivityIndicator size="large" color="#0F2557" />
      </View>
    );
  }

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
      {userToken == null ? (
        <RootStack.Screen name="Auth">
          {(props) => <AuthNavigator {...props} onLoginSuccess={setUserToken} />}
        </RootStack.Screen>
      ) : (
        <RootStack.Screen name="Main">
          {(props) => <MainTabs {...props} onLogout={() => setUserToken(null)} />}
        </RootStack.Screen>
      )}
    </RootStack.Navigator>
  );
};

const styles = StyleSheet.create({
  splashContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  logoutIconButton: { marginRight: 16, padding: 4 },
});

export default AppNavigator;

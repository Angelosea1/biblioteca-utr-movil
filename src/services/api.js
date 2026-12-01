import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const APP_TOKEN = process.env.EXPO_PUBLIC_API_APP_TOKEN;
export const SESSION_KEY = 'user_session_token';

// Helper simple para todas las peticiones a la API con doble token (x-api-token + Bearer JWT)
export const apiRequest = async (path, options = {}, onUnauthorized) => {
  const sessionRaw = await SecureStore.getItemAsync(SESSION_KEY);
  const session = sessionRaw ? JSON.parse(sessionRaw) : null;

  const headers = {
    'Content-Type': 'application/json',
    'x-api-token': APP_TOKEN,
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  // Regla de la API: si responde 401 (token inválido/expirado), limpia sesión y manda al Login
  if (response.status === 401 && onUnauthorized) {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    onUnauthorized();
  }

  if (!response.ok) {
    const detail = data?.errors?.[0]?.mensaje || data?.message || 'Error en la petición';
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  return data;
};

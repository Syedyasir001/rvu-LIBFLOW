import { NativeModules, Platform } from 'react-native';

const DEFAULT_FALLBACK_URL = 'http://localhost:3000/api';
const PHYSICAL_DEVICE_URL = 'http://192.168.1.10:3000/api';

function normalizeHostFromScriptUrl(scriptUrl?: string) {
  if (!scriptUrl) {
    return null;
  }

  const match = scriptUrl.match(/^https?:\/\/([^/:]+)(?::\d+)?/);
  return match?.[1] ?? null;
}

export function resolveApiBaseUrl(
  scriptUrl?: string,
  overrideUrl?: string,
) {
  if (overrideUrl && overrideUrl.trim()) {
    return overrideUrl.trim().replace(/\/$/, '');
  }

  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/$/, '');
  }

  if (__DEV__) {
    const host = normalizeHostFromScriptUrl(scriptUrl);
    if (host && host !== 'localhost' && !host.includes('127.0.0.1')) {
      return `http://${host}:3000/api`;
    }

    if (Platform.OS === 'android') {
      return PHYSICAL_DEVICE_URL;
    }

    return PHYSICAL_DEVICE_URL;
  }

  return DEFAULT_FALLBACK_URL;
}

export const BASE_URL = resolveApiBaseUrl(
  NativeModules?.SourceCode?.scriptURL,
);

console.log('🔗 API Base URL:', BASE_URL);

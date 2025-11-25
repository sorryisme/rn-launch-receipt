import axios from 'axios';
import {captureException} from '../utils/sentry';
import {Alert} from 'react-native';
import {
  EXPO_PUBLIC_GOOGLE_API_KEY,
  EXPO_PUBLIC_GOOGLE_API_URL,
  EXPO_PUBLIC_OCR_API_URL,
  EXPO_PUBLIC_OCR_SECRET_KEY,
} from '@/constants/EnvConstant';

interface AxiosConfig {
  baseURL: string;
  headers?: {
    'Content-Type'?: string;
    'X-OCR-SECRET'?: string;
    [key: string]: string | undefined;
  };
}

// axios 인스턴스 생성
export const createAxiosInstance = (config: AxiosConfig) => {
  const instance = axios.create({
    baseURL: config.baseURL,
    headers: {
      'Content-Type': config.headers?.['Content-Type'] || 'multipart/form-data',
      ...config.headers,
    },
  });

  instance.interceptors.request.use(
    config => {
      return config;
    },
    error => {
      return Promise.reject(error);
    },
  );

  instance.interceptors.response.use(
    response => {
      return response;
    },
    error => {
      captureException(error);
      return Promise.reject(error);
    },
  );

  return instance;
};

export const ocrAxiosInstance = createAxiosInstance({
  baseURL: EXPO_PUBLIC_OCR_API_URL || '',
  headers: {
    'X-OCR-SECRET': EXPO_PUBLIC_OCR_SECRET_KEY || '',
  },
});

export const googleAxiosInstance = createAxiosInstance({
  baseURL: EXPO_PUBLIC_GOOGLE_API_URL + '?key=' + EXPO_PUBLIC_GOOGLE_API_KEY,
  headers: {
    'Content-Type': 'application/json',
  },
});

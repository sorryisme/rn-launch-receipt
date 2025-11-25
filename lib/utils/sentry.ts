import * as Sentry from '@sentry/react-native';

/**
 * sentry에 오류를 캡쳐하고 보고합니다.
 */
export const captureException = (error: any) => Sentry.captureException(error);

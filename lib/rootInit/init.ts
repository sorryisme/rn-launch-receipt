import * as Sentry from '@sentry/react-native';
import {Amplify} from 'aws-amplify';
import outputs from '../../amplify_outputs.json';
import CustomError from '@/errors/CustomError';

export const rootInit = () => {
  //AWS Amplify 설정
  Amplify.configure(outputs);

  // 센트리 세팅
  Sentry.init({
    dsn: 'https://.ingest.us.sentry.io/',
    sendDefaultPii: true,
  });

  ErrorUtils.setGlobalHandler((error, isFatal) => {
    const isCustomError = error instanceof CustomError;

    // 커스텀 에러는 개별 함수에서 따로 캡쳐링을 수행할 것 그 외의 에러만 여기서 처리
    if (!isCustomError) {
      Sentry.captureException(error);
    }
  });
};

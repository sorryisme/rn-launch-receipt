import AuthCustomError from '@/errors/AuthError';
import {captureException} from '@/lib/utils/sentry';
import {fetchAuthSession} from 'aws-amplify/auth';
import {useNavigation} from 'expo-router';
import {useEffect} from 'react';

/**
 * 로그인 상태 확인 후 로그인 페이지로 이동
 */
export function useAuthCheck() {
  const navigation = useNavigation();

  useEffect(() => {
    const checkUser = async () => {
      try {
        const session = await fetchAuthSession();
        const isLogin = session.tokens !== null && session.tokens !== undefined;

        if (!isLogin) {
          navigation.navigate('screens/userLogin' as never);
        } else {
          navigation.navigate('(tabs)' as never);
        }
      } catch (error: any) {
        captureException(error);
        throw new AuthCustomError('로그인 검증 중 에러');
      }
    };
    checkUser();
  }, []);
}

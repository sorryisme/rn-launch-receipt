import AuthCustomError from '@/errors/AuthError';
import {AuthUser, fetchAuthSession, getCurrentUser, signIn, signOut} from 'aws-amplify/auth';

/**
 * aws 관련 로그인 기능들만 구현
 */
export function useAuth() {
  const login = async (email: string, password: string) => {
    try {
      const signInResult = await signIn({
        username: email,
        password: password,
        options: {
          authFlowType: 'USER_PASSWORD_AUTH',
        },
      });
      return signInResult;
    } catch (error: any) {
      throw new AuthCustomError(error.message);
    }
  };

  const logout = async () => {
    try {
      const signOutResult = await signOut();
      return signOutResult;
    } catch (error: any) {
      throw new AuthCustomError(error.message);
    }
  };

  const getUser = async () => {
    try {
      const user = await getCurrentUser();
      return user;
    } catch (error: any) {
      throw new AuthCustomError(error.message);
    }
  };

  const isLogin = async () => {
    const session = await fetchAuthSession();
    return session.tokens !== null && session.tokens !== undefined;
  };

  return {
    login,
    logout,
    getUser,
    isLogin,
  };
}

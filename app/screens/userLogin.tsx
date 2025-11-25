import AuthCustomError from '@/errors/AuthError';

import { useAuth } from '@/hooks/auth/useAuth';
import { useAuthCheck } from '@/hooks/auth/useAuthCheck';
import { showErrorToast } from '@/lib/utils/toast';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { confirmSignIn } from 'aws-amplify/auth';
import { useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, SafeAreaView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const LoginScreen = () => {
  useAuthCheck();

  const [loginInfo, setLoginInfo] = useState<{email: string; password: string}>({
    email: '',
    password: '',
  });
  const [saveEmail, setSaveEmail] = useState(false);

  const navigation = useNavigation();
  const {login} = useAuth();

  // 저장된 이메일 불러오기
  useEffect(() => {
    const loadSavedEmail = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem('savedEmail');
        if (savedEmail) {
          setLoginInfo(prev => ({...prev, email: savedEmail}));
          setSaveEmail(true);
        }
      } catch (error) {
        showErrorToast('이메일 불러오기 실패');
      }
    };
    loadSavedEmail();
  }, []);

  const handleLoginInfo = (key: keyof typeof loginInfo, value: string) => {
    setLoginInfo({...loginInfo, [key]: value});
  };

  const handleLogin = async () => {
    let isSignedIn = false;
    try {
      // 불러오기
      saveEmail
        ? await AsyncStorage.setItem('savedEmail', loginInfo.email)
        : await AsyncStorage.removeItem('savedEmail');

      const loginResult = await login(loginInfo.email, loginInfo.password);

      isSignedIn = loginResult.isSignedIn;

      if (loginResult?.nextStep?.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED') {
        const confirmResult = await confirmSignIn({
          challengeResponse: loginInfo.password,
        });

        isSignedIn = confirmResult.isSignedIn;
      }

      if (!isSignedIn) {
        throw new AuthCustomError('로그인 실패');
      }

      navigation.navigate('(tabs)' as never);
    } catch (error: any) {
      Alert.alert('로그인 실패', error.message);
      throw new AuthCustomError(error.message);
    }
  };

  const realoadLogin = () => navigation.navigate('(tabs)' as never);

  return (
    <SafeAreaView className='flex-1 bg-white'>
      <View className='flex-1 p-6 justify-center'>
        <Text className='text-3xl font-bold mb-8 text-center text-gray-800'>로그인</Text>

        <View className='space-y-4'>
          <View>
            <Text className='text-sm font-medium text-gray-700 mb-1'>이메일</Text>
            <TextInput
              className='bg-gray-50 border border-gray-300 rounded-xl p-4'
              placeholder='이메일을 입력해주세요'
              value={loginInfo.email}
              onChangeText={text => handleLoginInfo('email', text)}
              keyboardType='email-address'
              autoCapitalize='none'
            />
          </View>

          <View>
            <Text className='text-sm font-medium text-gray-700 mb-1'>비밀번호</Text>
            <TextInput
              className='bg-gray-50 border border-gray-300 rounded-xl p-4'
              placeholder='비밀번호를 입력해주세요'
              value={loginInfo.password}
              onChangeText={text => handleLoginInfo('password', text)}
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            className='flex-row items-center mt-2'
            onPress={() => setSaveEmail(!saveEmail)}
          >
            <View
              className={`w-5 h-5 border rounded mr-2 ${saveEmail ? 'bg-blue-500' : 'bg-white'}`}
            />
            <Text className='text-sm text-gray-600'>이메일 저장하기</Text>
          </TouchableOpacity>

          <TouchableOpacity className='bg-blue-500 rounded-xl py-4 mt-6' onPress={handleLogin}>
            <Text className='text-white text-center font-semibold text-lg'>로그인하기</Text>
          </TouchableOpacity>

          <TouchableOpacity className='bg-blue-500 rounded-xl py-4 mt-6' onPress={realoadLogin}>
            <Text className='text-white text-center font-semibold text-lg'>새로고침 하기</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default LoginScreen;

import {GluestackUIProvider} from '@/components/ui/gluestack-ui-provider';
import '@/global.css';
import {DarkTheme, DefaultTheme, ThemeProvider} from '@react-navigation/native';
import {useFonts} from 'expo-font';
import {Stack} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {useEffect, useState} from 'react';
import 'react-native-reanimated';

import {Spinner} from '@/components/ui/spinner';
import {dbInit} from '@/db/init';
import {useColorScheme} from '@/hooks/useColorScheme';
import {rootInit} from '@/lib/rootInit/init';
import {captureException} from '@/lib/utils/sentry';
import {Camera} from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as SplashScreen from 'expo-splash-screen';
import React from 'react';
import Toast from 'react-native-toast-message';
import * as Updates from 'expo-updates';
import Constants, {ExecutionEnvironment} from 'expo-constants';

SplashScreen.preventAutoHideAsync();

rootInit();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function initialize() {
      try {
        setIsReady(false);
        await dbInit();
        await requestCameraPermission();
        await requestMediaLibraryPermission();

        if (loaded) {
          await SplashScreen.hideAsync();
        }

        // expo go가 아닌 경우에만 업데이트 체크 및 수행
        if (Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
          const update = await Updates.checkForUpdateAsync();

          if (update.isAvailable) {
            await Updates.fetchUpdateAsync();
            await Updates.reloadAsync();
          }
        }
      } catch (error: any) {
        captureException(error);
        Toast.show({
          type: 'error',
          text1: 'Initialization failed:',
          text2: error?.message || '확인불가 메세지',
        });
      } finally {
        setIsReady(true);
      }
    }

    initialize();
  }, [loaded]);

  const requestCameraPermission = async () => {
    const {status} = await Camera.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('카메라 권한이 필요합니다.');
      return false;
    }
    return true;
  };

  const requestMediaLibraryPermission = async () => {
    const {status} = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('앨범 접근 권한이 필요합니다.');
      return false;
    }
    return true;
  };

  if (!isReady) {
    return <Spinner size='small' color='primary' />;
  }

  return (
    <>
      <GluestackUIProvider mode='light'>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name='screens/userLogin' options={{headerShown: false}} />
            <Stack.Screen name='(tabs)' options={{headerShown: false}} />
            <Stack.Screen name='+not-found' />
            <Stack.Screen name='screens/camera' options={{headerShown: false}} />
          </Stack>
          <StatusBar style='auto' />
        </ThemeProvider>
      </GluestackUIProvider>
      <Toast />
    </>
  );
}

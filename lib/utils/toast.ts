import Toast from 'react-native-toast-message';

export const showErrorToast = (message: string) => {
  Toast.show({
    type: 'error',
    text1: message,
    visibilityTime: 0,
    autoHide: false,
  });
};

import CustomError from '@/errors/CustomError';
import {captureException} from '@sentry/react-native';
import {Camera, CameraCapturedPicture, CameraView} from 'expo-camera';

export const takePicktureByCamera = async (
  cameraRef: React.RefObject<CameraView>,
): Promise<CameraCapturedPicture> => {
  try {
    const {status} = await Camera.getCameraPermissionsAsync();
    if (status !== 'granted') {
      await Camera.requestCameraPermissionsAsync();
    }

    const picture = await cameraRef.current?.takePictureAsync({
      quality: 0.9,
      scale: 1,
      base64: false,
      exif: true,
      skipProcessing: true,
      shutterSound: false,
      imageType: 'jpg',
    });

    if (!picture) throw new CustomError('촬영 실패');

    return picture;
  } catch (error) {
    captureException(error);
    throw error;
  }
};

import CustomError from '@/errors/CustomError';
import {ImageManipulator, SaveFormat} from 'expo-image-manipulator';
import Toast from 'react-native-toast-message';
import {showErrorToast} from './toast';
import {Alert} from 'react-native';

type Transform = {
  rotation: number; // 회전 각도 (도 단위)
  flipHorizontal: boolean; // 좌우 반전 여부
  flipVertical: boolean; // 상하 반전 여부
};

const getTransformFromOrientation = (orientation: number): Transform => {
  switch (orientation) {
    case 1: // Top-left: 기본 상태 (회전, 반전 없음)
      return {rotation: 0, flipHorizontal: false, flipVertical: false};
    case 2: // Top-right: 수평 반전
      return {rotation: 0, flipHorizontal: true, flipVertical: false};
    case 3: // Bottom-right: 180도 회전
      return {rotation: 180, flipHorizontal: false, flipVertical: false};
    case 4: // Bottom-left: 수직 반전
      return {rotation: 0, flipHorizontal: false, flipVertical: true};
    case 5: // Left-top (Transpose): 수평 반전 후 90도 시계 방향 회전
      return {rotation: 90, flipHorizontal: true, flipVertical: false};
    case 6: // Right-top: 90도 시계 방향 회전
      return {rotation: 90, flipHorizontal: false, flipVertical: false};
    case 7: // Right-bottom (Transverse): 수평 반전 후 270도(90도 반시계) 회전
      return {rotation: 270, flipHorizontal: true, flipVertical: false};
    case 8: // Left-bottom: 270도(90도 반시계) 회전
      return {rotation: 270, flipHorizontal: false, flipVertical: false};
    default:
      return {rotation: 0, flipHorizontal: false, flipVertical: false};
  }
};

export const resizeImage = async (uri: string, orientation?: number) => {
  let context = ImageManipulator.manipulate(uri);

  if (orientation && orientation !== 6) {
    Alert.alert('정방향으로 찍히지 않았습니다. 다시 시도하거나 찍은 후 앨범에서 선택해주세요');
    throw new CustomError(
      '정방향으로 찍히지 않았습니다. 다시 시도하거나 찍은 후 앨범에서 선택해주세요',
    );
  }

  // // EXIF orientation 값을 기반으로 회전 및 반전 처리
  // if (orientation) {
  //   const transform = getTransformFromOrientation(orientation);
  //   console.log(transform);
  //   // 회전 적용
  //   if (transform.rotation !== 0) {
  //     context = context.rotate(transform.rotation);
  //   }
  //   // 좌우 반전 적용
  //   if (transform.flipHorizontal) {
  //     context = context.flip('horizontal');
  //   }
  //   // 상하 반전 적용
  //   if (transform.flipVertical) {
  //     context = context.flip('vertical');
  //   }
  // }

  const resizedImage = await context.resize({width: 1500}).renderAsync();
  const resultImage = await resizedImage.saveAsync({
    format: SaveFormat.JPEG,
  });
  return resultImage;
};

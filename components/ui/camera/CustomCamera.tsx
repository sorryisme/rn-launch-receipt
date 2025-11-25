import CustomError from '@/errors/CustomError';
import {requestGoogleAI} from '@/lib/api/googleApi';
import {requestNaverOcr} from '@/lib/api/ocrApi';
import {resizeImage} from '@/lib/utils/image';
import {useCameraStore, useDateStore, useSelectionStore} from '@/store/useStore';
import {GoogleAIResponse} from '@/types/google';
import {uploadData} from 'aws-amplify/storage';
import dayjs from 'dayjs';
import {CameraCapturedPicture, CameraView, useCameraPermissions} from 'expo-camera';
import React, {useRef, useState, useCallback} from 'react';
import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Toast from 'react-native-toast-message';
import {Spinner} from '../spinner';
import SelectionUI from './SelectionUI';
import {takePicktureByCamera} from '@/lib/api/camera';
import {captureException} from '@/lib/utils/sentry';
import {EXPO_PUBLIC_CLOUDFRONT_URL} from '@/constants/EnvConstant';
import {useNavigation} from 'expo-router';

const CustomCamera = () => {
  const cameraRef = useRef<CameraView>(null);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();
  const {setShowSelectionUI, setOptions, showSelectionUI, setSelectedStoreName, setSelectedAmount} =
    useSelectionStore();
  const {setStoreUrl} = useCameraStore();
  const {date} = useDateStore();

  const handlePicture = useCallback(async () => {
    try {
      if (!isReady) {
        return;
      }

      const picture = await takePicktureByCamera(cameraRef);

      // 로딩 시작
      setIsLoading(true);

      //1. 영수증 정보 추출
      const googleResult: GoogleAIResponse = await processImage(picture);

      const isDateAlert =
        googleResult.payment_dates.length > 0 && !googleResult.payment_dates.includes(date);

      if (isDateAlert) {
        Alert.alert('날짜 불일치', '영수증의 결제 날짜가 선택한 날짜와 다릅니다. 주의해주세요');
      }

      // 3. 이미지 리사이즈 후 업로드
      const s3_url = await uploadImage(picture);

      setStoreUrl(s3_url);
      //선택된 데이터 초기화 작업
      setSelectedStoreName('');
      setSelectedAmount('');

      //나중에 선택용 데이터 추가
      setOptions({
        storeNames: googleResult.store_names || [],
        amounts: googleResult.payment_amounts || [],
      });

      setShowSelectionUI(true);
    } catch (e: any) {
      setShowSelectionUI(false);
      Toast.show({
        type: 'error',
        text1: '영수증 찍기 실패',
        text2: e?.message || '[확인불가]다시 시도해주세요.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    isReady,
    date,
    setStoreUrl,
    setSelectedStoreName,
    setSelectedAmount,
    setOptions,
    setShowSelectionUI,
  ]);

  /**
   * 영수증 이미지 처리
   * 1. 네이버 OCR 요청
   * 2. Google AI 요청
   * 3. 영수증 정보 반환
   */
  const processImage = async (picture: CameraCapturedPicture) => {
    const ocrResult = await requestNaverOcr({imagePath: picture.uri});
    const googleResult = await requestGoogleAI({text: JSON.stringify(ocrResult)});
    return googleResult;
  };

  /**
   * 영수증 이미지 업로드
   * 1. 이미지 리사이즈
   * 2. 이미지 업로드
   * 3. 업로드된 이미지 URL 반환
   */
  const uploadImage = async (picture: CameraCapturedPicture) => {
    try {
      const resizedImage = await resizeImage(picture.uri, picture.exif?.Orientation);
      const image = await fetch(resizedImage.uri).then(res => res.blob());
      const fileName = dayjs().format('YYYYMMDDHHmmss') + '.jpg';

      const s3_result = await uploadData({
        path: ({identityId}) => `receipts/${identityId}/${fileName}`,
        data: image,
      }).result;

      return `${EXPO_PUBLIC_CLOUDFRONT_URL}/${s3_result.path}`;
    } catch (error) {
      captureException(error);
      throw error;
    }
  };

  const handleClose = () => navigation.goBack();

  const renderCamera = () => (
    <CameraView
      ref={cameraRef}
      style={styles.camera}
      facing={'back'}
      autofocus='on'
      onCameraReady={() => setIsReady(true)}
    >
      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <Text style={styles.closeButtonText}>닫기</Text>
      </TouchableOpacity>

      {isLoading ? (
        <View style={styles.container}>
          <Spinner size='large' color='primary' />
        </View>
      ) : (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={handlePicture}>
            <Text style={styles.text}>영수증 찍기</Text>
          </TouchableOpacity>
        </View>
      )}
    </CameraView>
  );

  return <View style={styles.container}>{showSelectionUI ? <SelectionUI /> : renderCamera()}</View>;
};

export default CustomCamera;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    margin: 64,
  },
  button: {
    flex: 1,
    alignSelf: 'flex-end',
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    padding: 10,
    zIndex: 1,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

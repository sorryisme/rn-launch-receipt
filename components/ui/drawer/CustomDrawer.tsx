import {Button, ButtonText} from '@/components/ui/button';
import {
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
} from '@/components/ui/drawer';
import {Heading} from '@/components/ui/heading';
import {Text} from '@/components/ui/text';
import {requestGoogleAI} from '@/lib/api/googleApi';
import {requestNaverOcr} from '@/lib/api/ocrApi';
import {resizeImage} from '@/lib/utils/image';
import {
  useBottomDrawerStore,
  useCameraStore,
  useDateStore,
  useMarkedDatesStore,
  useSelectionStore,
} from '@/store/useStore';
import {GoogleAIResponse} from '@/types/google';
import {uploadData} from 'aws-amplify/storage';
import dayjs from 'dayjs';
import * as ImagePicker from 'expo-image-picker';
import {router} from 'expo-router';
import React, {useState} from 'react';
import {Alert, Image, StyleSheet, TouchableOpacity} from 'react-native';
import Toast from 'react-native-toast-message';
import ImageView from 'react-native-image-viewing';
import {EXPO_PUBLIC_CLOUDFRONT_URL} from '@/constants/EnvConstant';

const BottomDrawer = ({setIsLoading}: {setIsLoading: (isLoading: boolean) => void}) => {
  const {isShow, setIsShow} = useBottomDrawerStore();
  const [isImageVisible, setIsImageVisible] = useState(false);

  const {markedDates} = useMarkedDatesStore();
  const {date} = useDateStore();
  const markedDate = markedDates[date];
  const {setStoreUrl} = useCameraStore();
  const {setShowSelectionUI, setOptions, setSelectedStoreName, setSelectedAmount, showSelectionUI} =
    useSelectionStore();

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        quality: 1,
        selectionLimit: 1,
        exif: true,
      });

      if (result.canceled) {
        return;
      }
      setIsLoading(true);

      const selectedImageUri = result.assets[0].uri;

      //1. 영수증 정보 추출
      const ocrResult = await requestNaverOcr({
        imagePath: selectedImageUri,
      });

      // 2. 영수증 기반 최종 데이터 추출
      const googleResult: GoogleAIResponse = await requestGoogleAI({
        text: JSON.stringify(ocrResult),
      });

      const isDateAlert =
        googleResult.payment_dates.length > 0 && !googleResult.payment_dates.includes(date);

      if (isDateAlert) {
        Alert.alert('날짜 불일치', '영수증의 결제 날짜가 선택한 날짜와 다릅니다. 주의해주세요');
      }

      // 3. 이미지 리사이즈
      const resizedImage = await resizeImage(selectedImageUri, result.assets[0].exif?.Orientation);
      const image = await fetch(resizedImage.uri).then(res => res.blob());

      // 4. 이미지 업로드
      const fileName = dayjs().format('YYYYMMDDHHmmss') + '.jpg';

      const s3_result = await uploadData({
        path: ({identityId}) => `receipts/${identityId}/${fileName}`,
        data: image,
      }).result;

      const s3_url = `${EXPO_PUBLIC_CLOUDFRONT_URL}/${s3_result.path}`;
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
      setIsShow(false);
    } catch (e) {
      console.log(e);
      Toast.show({
        type: 'error',
        text1: '앨범에서 추출하기 실패',
        text2: '다시 시도해주세요.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const hasData = markedDate?.store_name || markedDate?.payment_amount;
  const isImage = markedDate?.image_path;

  return (
    <Drawer
      isOpen={isShow}
      onClose={() => setIsShow(false)}
      size={hasData ? 'md' : 'sm'}
      anchor='bottom'
    >
      <DrawerBackdrop />
      <DrawerContent>
        {hasData && (
          <DrawerHeader>
            <Heading size='xl'>
              {markedDate.store_name} : {markedDate.payment_amount}원
            </Heading>
          </DrawerHeader>
        )}
        {isImage && (
          <>
            <DrawerHeader>
              <TouchableOpacity onPress={() => setIsImageVisible(true)} style={{width: '100%'}}>
                <Image
                  source={{uri: markedDate.image_path}}
                  style={{width: '100%', height: 100, marginBottom: 10, marginTop: 10}}
                  resizeMode='contain'
                />
              </TouchableOpacity>
            </DrawerHeader>
            <ImageView
              images={[{uri: markedDate.image_path}]}
              imageIndex={0}
              visible={isImageVisible}
              onRequestClose={() => setIsImageVisible(false)}
            />
          </>
        )}
        <DrawerHeader style={{marginTop: 10}}>
          <Heading size='xl'>사진 선택</Heading>
        </DrawerHeader>
        <DrawerBody>
          <Text size='2xl' className='text-typography-800'>
            앨범 또는 촬영을 선택해주세요
          </Text>
        </DrawerBody>
        <DrawerFooter className='flex-row gap-2'>
          <Button onPress={pickImage} className='flex-1'>
            <ButtonText>앨범선택</ButtonText>
          </Button>
          <Button
            onPress={() => {
              setIsShow(false);
              router.push('/screens/camera');
            }}
            className='flex-1'
          >
            <ButtonText>사진촬영</ButtonText>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default React.memo(BottomDrawer);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
});

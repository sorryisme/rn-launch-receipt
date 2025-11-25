import dayjs from 'dayjs';

import FormData from 'form-data';
import 'react-native-get-random-values';
import {v4 as uuidv4} from 'uuid';
import {ocrAxiosInstance} from './axios';
import {OcrRequestParams} from '@/types/ocr';
import {getInferTexts} from '../utils/text';
import {showErrorToast} from '../utils/toast';
import CustomError from '@/errors/CustomError';
import {captureException} from '../utils/sentry';

/**
 * 네이버 OCR Request
 * @returns 영수증 문자열만 추출해서 배열로 리턴
 */
export const requestNaverOcr = async ({imagePath, fileName}: OcrRequestParams) => {
  try {
    const formData = new FormData();

    // message 데이터 구성
    const message = {
      version: 'v2',
      lang: 'ko',
      requestId: uuidv4(), // uuid 라이브러리 사용
      timestamp: dayjs().unix(),
      images: [
        {
          format: 'jpg',
          name: fileName ? fileName : `영수증_${dayjs().format('YYYYMMDDhhmmss')}.jpg`,
        },
      ],
    };

    formData.append('message', JSON.stringify(message));

    formData.append('file', {
      uri: imagePath,
      type: 'image/jpeg',
      name: `${fileName ? fileName : `영수증_${dayjs().format('YYYYMMDDhhmmss')}`}.jpg`,
    });

    const response = await ocrAxiosInstance.post('/general', formData);
    return getInferTexts(response.data);
  } catch (error) {
    captureException(error);
    showErrorToast('영수증 추출 실패');
    throw new CustomError('영수증 추출 실패');
  }
};

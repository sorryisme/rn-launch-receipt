import {ContentPart} from '@/types/google';
import 'react-native-get-random-values';
import google_script from '../utils/script';
import {getGoogleJsonTexts} from '../utils/text';
import {googleAxiosInstance} from './axios';
import {showErrorToast} from '../utils/toast';
import CustomError from '@/errors/CustomError';
import {captureException} from '../utils/sentry';

export const requestGoogleAI = async ({text}: ContentPart) => {
  try {
    const contents = [{parts: [{text: google_script}, {text}]}];
    const response = await googleAxiosInstance.post('', {contents});

    return getGoogleJsonTexts(response?.data?.candidates[0]?.content?.parts[0]?.text || '');
  } catch (error: any) {
    captureException(error);
    showErrorToast('구글 AI 요청 실패');
    throw new CustomError('구글 AI 요청 실패');
  }
};

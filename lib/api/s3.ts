import {captureException} from '@sentry/react-native';
import dayjs from 'dayjs';
import {uploadData} from 'aws-amplify/storage';

export const uploadPdf = async (pdf: Blob, currentMonth: string) => {
  try {
    const s3_result = await uploadData({
      path: ({identityId}) =>
        `receipts/${identityId}/${currentMonth}_${dayjs().format('HHmmss')}_receipt.pdf`,
      data: pdf,
    }).result;

    const s3_url = `https://a.cloudfront.net/${s3_result.path}`;

    return s3_url;
  } catch (error: any) {
    captureException(error);
    throw error;
  }
};

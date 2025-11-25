import {captureException} from '../utils/sentry';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';

export const generatePDFByHtml = async (html: string) => {
  try {
    const {uri} = await Print.printToFileAsync({
      html,
      base64: false,
      width: 595,
      height: 842,
    });

    const pdf = await fetch(uri).then(res => res.blob());

    // 임시 파일 삭제
    FileSystem.deleteAsync(uri);

    return pdf;
  } catch (error: any) {
    captureException(error);
    throw error;
  }
};

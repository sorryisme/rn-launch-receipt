import {MarkedDates} from '@/store/useStore';
import {JsonData} from '@/types/ocr';
import dayjs from 'dayjs';

export const getInferTexts = (jsonData: JsonData) =>
  jsonData.images.flatMap(image => image.fields.map(field => field.inferText));

export const getGoogleJsonTexts = (jsonString: string) => {
  const parsedJson = jsonString.replace(/```json/g, '').replace(/```/g, '');
  const json = JSON.parse(parsedJson);
  return json;
};

/**
 * 날짜 텍스트 화
 * 날짜;식당명;결제금액
 * 날짜는 필수 없으면 빈 문자열 적용
 */
export const parseText = (yearMonth: string, markedDate: MarkedDates) => {
  let text = '';
  const start = dayjs(yearMonth).startOf('month');
  const end = dayjs(yearMonth).endOf('month');

  for (let i = start; i <= end; i = i.add(1, 'day')) {
    const date = i.format('YYYY-MM-DD');
    const store_name = markedDate[date]?.store_name || '';
    const payment_amount = markedDate[date]?.payment_amount || '';
    text += `${date};${store_name};${payment_amount}\n`;
  }
  return text;
};

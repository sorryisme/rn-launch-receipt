import {Alert} from 'react-native';

import {useDateStore, useMarkedDatesStore} from '@/store/useStore';
import * as Clipboard from 'expo-clipboard';

import {
  getPdfDownloadByMonth,
  insertPdfDownload,
  PdfDownload,
  softDeleteReceiptByDate,
  updateReceiptByDate,
} from '@/db/init';
import CustomError from '@/errors/CustomError';
import {generatePDFByHtml} from '@/lib/api/pdf';
import {uploadPdf} from '@/lib/api/s3';
import {parseText} from '@/lib/utils/text';
import {showErrorToast} from '@/lib/utils/toast';
import {useEffect, useState} from 'react';

export const usePDF = () => {
  const {markedDates, setMarkedDates} = useMarkedDatesStore();
  const {currentMonth} = useDateStore();
  const [pdfDownloads, setPdfDownloads] = useState<PdfDownload[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastTap, setLastTap] = useState<number | null>(null);
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [editedStoreName, setEditedStoreName] = useState('');
  const [editedPaymentAmount, setEditedPaymentAmount] = useState('');

  useEffect(() => {
    const fetchPdfDownloads = async () => {
      const pdfDownloads = await getPdfDownloadByMonth(currentMonth);
      setPdfDownloads(pdfDownloads);
    };

    // 화면상에서 PDF 다운로드 버튼 클릭 후 데이터 갱신
    if (!isLoading) {
      fetchPdfDownloads();
    }
  }, [currentMonth, isLoading]);

  const images = Object.entries(markedDates).map(([date, data]) => {
    return {
      id: data.id,
      imagePath: data.image_path,
      date: date,
      store_name: data.store_name,
      payment_amount: data.payment_amount,
    };
  });

  const generatePDF = async () => {
    try {
      if (images.length <= 0) {
        Alert.alert('날짜 또는 데이터가 없습니다.', '저장된 데이터를 확인해주세요');
        return;
      }

      setIsLoading(true);
      const htmlContent = `
          <html>
            <head>
              <style>
                body {
                  margin: 0;
                  padding: 20px;
                }
                .grid-container {
                  display: grid;
                  grid-template-columns: repeat(2, 1fr);
                  grid-gap: 10px;
                  width: 555px; /* A4 너비(595) - 여백(40) */
                }
                .grid-item {
                  width: 100%;
                }
                img {
                  width: 100%;
                  height: 450px; /* 이미지 높이 증가 */
                  object-fit: contain;
                  margin-bottom: 5px;
                }
                h2 {
                  font-size: 12px; /* 텍스트 크기 감소 */
                  margin: 0 0 10px 0;
                  font-weight: normal; /* 글자 두께 감소 */
                }
              </style>
            </head>
            <body>
              <div class="grid-container">
                ${images
                  .map(
                    image => `
                  <div class="grid-item">
                    <img src="${image.imagePath}" />
                    <h2>${image.date} ${image.store_name} ${image.payment_amount}</h2>
                  </div>
                `,
                  )
                  .join('')}
              </div>
            </body>
          </html>
        `;

      const pdf = await generatePDFByHtml(htmlContent);
      const s3_url = await uploadPdf(pdf, currentMonth);

      // DB 저장
      await insertPdfDownload({
        s3_url,
        month: currentMonth,
      });

      // 클립보드에 복사
      await Clipboard.setStringAsync(s3_url);

      Alert.alert('PDF 생성 완료', '클립보드에 복사되었습니다.');
    } catch (error) {
      showErrorToast('PDF 생성 실패');
      throw new CustomError('PDF 생성 실패');
    } finally {
      setIsLoading(false);
    }
  };

  const copyText = () => {
    if (!currentMonth || !markedDates) {
      Alert.alert('날짜 또는 데이터가 없습니다.');
      return;
    }

    Clipboard.setStringAsync(parseText(currentMonth, markedDates));
    Alert.alert('텍스트 복사 완료, 클립보드에 복사되었습니다.');
  };

  const handleEdit = (date: string, store_name: string, payment_amount: string) => {
    setEditingDate(date);
    setEditedStoreName(store_name);
    setEditedPaymentAmount(payment_amount);
  };

  const handleDoubleTap = (date: string, store_name: string, payment_amount: string) => {
    const now = Date.now();
    if (lastTap && now - lastTap < 300) {
      // 300ms 내에 두 번째 탭이 발생하면 더블 탭으로 인식
      handleEdit(date, store_name, payment_amount);
      setLastTap(null);
    } else {
      setLastTap(now);
    }
  };

  const handleSave = async (date: string) => {
    try {
      await updateReceiptByDate(date, editedStoreName, editedPaymentAmount);
      const newMarkedDates = {...markedDates};
      newMarkedDates[date] = {
        ...newMarkedDates[date],
        store_name: editedStoreName,
        payment_amount: editedPaymentAmount,
      };
      setMarkedDates(newMarkedDates);
      setEditingDate(null);
    } catch (error) {
      showErrorToast('저장 중 오류가 발생했습니다');
    }
  };

  const handleDelete = async (date: string) => {
    Alert.alert('삭제 확인', '이 항목을 삭제하시겠습니까?', [
      {
        text: '취소',
        style: 'cancel',
      },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await softDeleteReceiptByDate(date);
          const newMarkedDates = {...markedDates};
          delete newMarkedDates[date];
          setMarkedDates(newMarkedDates);
        },
      },
    ]);
  };

  return {
    editingDate,
    isLoading,
    pdfDownloads,
    markedDates,
    editedStoreName,
    editedPaymentAmount,
    generatePDF,
    copyText,
    handleDoubleTap,
    handleSave,
    handleDelete,
    setEditedStoreName,
    setEditedPaymentAmount,
  };
};

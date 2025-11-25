import {ThemedText} from '@/components/ThemedText';
import {
  Accordion,
  AccordionContent,
  AccordionContentText,
  AccordionHeader,
  AccordionIcon,
  AccordionItem,
  AccordionTitleText,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {PdfDownload} from '@/db/init';
import React from 'react';
import {Alert, StyleSheet, TouchableOpacity, View} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {ChevronDownIcon, ChevronUpIcon} from '../icon';

interface PDFDownloadLinksProps {
  pdfDownloads: PdfDownload[];
}

const PDFDownloadLinks = ({pdfDownloads}: PDFDownloadLinksProps) => {
  const copyDownloadLink = async (s3_url: string) => {
    await Clipboard.setStringAsync(s3_url);
    Alert.alert('PDF 복사 완료', '클립보드에 복사되었습니다.');
  };

  if (!pdfDownloads || pdfDownloads.length <= 0) {
    return <View></View>;
  }

  return (
    <Accordion className='p-5 w-[100%] border-outline-100 bg-transparent'>
      <AccordionItem value='item-2' className='mt-5 rounded-lg'>
        <AccordionHeader>
          <AccordionTrigger className='focus:web:rounded-lg'>
            {({isExpanded}) => {
              return (
                <>
                  <AccordionTitleText>PDF 생성 리스트</AccordionTitleText>
                  {isExpanded ? (
                    <AccordionIcon as={ChevronUpIcon} />
                  ) : (
                    <AccordionIcon as={ChevronDownIcon} />
                  )}
                </>
              );
            }}
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          {pdfDownloads.map((download, index) => (
            <AccordionContentText className='mb-5' key={index}>
              <TouchableOpacity
                style={styles.pdfLinkItem}
                onPress={() => copyDownloadLink(download.s3_url)}
              >
                <ThemedText style={styles.pdfLinkText}>{download.created_at} 생성 PDF</ThemedText>
              </TouchableOpacity>
            </AccordionContentText>
          ))}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default PDFDownloadLinks;

const styles = StyleSheet.create({
  pdfLinkItem: {
    width: '100%',
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(124, 217, 246, 0.1)',
  },
  pdfLinkText: {
    fontSize: 14,
    color: '#3555f5',
    fontWeight: 'bold',
  },
});

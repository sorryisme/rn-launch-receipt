import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import ParallaxScrollView from '@/components/ParallaxScrollView';
import {ThemedText} from '@/components/ThemedText';
import {ThemedView} from '@/components/ThemedView';

import PDFDownloadLinks from '@/components/ui/accordion/PDFDownloadLinks';
import {CloseIcon, Icon} from '@/components/ui/icon';
import {usePDF} from '@/hooks/pdf/usePDF';

export default function TabTwoScreen() {
  const {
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
  } = usePDF();

  return (
    <ParallaxScrollView
      headerBackgroundColor={{light: 'white', dark: '#1D3D47'}}
      headerImage={
        <Image source={require('@/assets/images/cat-receipt2.jpeg')} style={styles.catLogo} />
      }
    >
      <PDFDownloadLinks pdfDownloads={pdfDownloads} />

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.downloadButton} onPress={generatePDF}>
          {isLoading ? (
            <ActivityIndicator size='small' color='#fff' />
          ) : (
            <ThemedText style={styles.buttonText}>PDF 다운로드</ThemedText>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.downloadButton} onPress={copyText}>
          <ThemedText style={styles.buttonText}>텍스트 복사하기</ThemedText>
        </TouchableOpacity>
      </View>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type='subtitle'>날짜, 상호명, 금액을 확인해주세요</ThemedText>
      </ThemedView>

      <ThemedView style={styles.datesContainer}>
        {Object.entries(markedDates).map(([date, data], index) => (
          <ThemedView key={date} style={styles.dateItem}>
            <View style={styles.dateHeader}>
              <ThemedText style={styles.dateText}>
                {index + 1}. 식사일: {date}
              </ThemedText>
              <TouchableOpacity style={{padding: 10}} onPress={() => handleDelete(date)}>
                <Icon as={CloseIcon} size='lg' />
              </TouchableOpacity>
            </View>

            {editingDate === date ? (
              <>
                <ThemedView style={styles.storeItem}>
                  <ThemedText>[상호명]: </ThemedText>
                  <TextInput
                    value={editedStoreName}
                    onChangeText={setEditedStoreName}
                    style={styles.input}
                  />
                </ThemedView>
                <ThemedView style={styles.storeItem}>
                  <ThemedText>[결제액]: </ThemedText>
                  <TextInput
                    value={editedPaymentAmount}
                    onChangeText={setEditedPaymentAmount}
                    style={styles.input}
                    keyboardType='numeric'
                  />
                  <TouchableOpacity style={styles.saveButton} onPress={() => handleSave(date)}>
                    <ThemedText style={styles.saveButtonText}>저장</ThemedText>
                  </TouchableOpacity>
                </ThemedView>
              </>
            ) : (
              <TouchableOpacity
                onPress={() => handleDoubleTap(date, data.store_name, data.payment_amount)}
              >
                <ThemedView style={styles.storeItem}>
                  <ThemedText>[상호명]: {data.store_name}</ThemedText>
                </ThemedView>
                <ThemedView style={styles.storeItem}>
                  <ThemedText>[결제액]: {data.payment_amount}원</ThemedText>
                </ThemedView>
              </TouchableOpacity>
            )}
          </ThemedView>
        ))}
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    marginTop: 20,
    flexDirection: 'row',
    gap: 8,
  },
  catLogo: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  datesContainer: {
    padding: 16,
  },
  dateHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateItem: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(161, 206, 220, 0.1)',
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  storeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  downloadButton: {
    backgroundColor: '#A1CEDC',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  buttonContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#A1CEDC',
    borderRadius: 4,
    padding: 4,
    marginLeft: 8,
  },
  saveButton: {
    backgroundColor: '#A1CEDC',
    padding: 10,
    borderRadius: 4,
    marginLeft: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

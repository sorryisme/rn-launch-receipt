import {saveReceipt, softDeleteReceiptByDate} from '@/db/init';
import CustomError from '@/errors/CustomError';
import DatabaseError from '@/errors/DatabaseError';
import {useCameraStore, useDateStore, useSelectionStore} from '@/store/useStore';
import dayjs from 'dayjs';
import {useNavigation} from 'expo-router';
import {useState} from 'react';
import ImageView from 'react-native-image-viewing';

import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';

// 선택 UI 렌더링
const SelectionUI = () => {
  const {
    options,
    selectedStoreName,
    selectedAmount,
    setShowSelectionUI,
    setSelectedStoreName,
    setOptions,
    setSelectedAmount,
  } = useSelectionStore();
  const {date} = useDateStore();
  const {storeUrl} = useCameraStore();
  const navigation = useNavigation();

  const [customStoreName, setCustomStoreName] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [isImageVisible, setIsImageVisible] = useState(false);
  const handleAddStoreName = () => {
    if (!customStoreName.trim()) {
      Alert.alert('가게명을 입력해주세요');
      return;
    }
    setOptions({
      ...options,
      storeNames: [...options.storeNames, customStoreName],
    });
    setCustomStoreName('');
  };

  const handleAddAmount = () => {
    if (!customAmount) {
      Alert.alert('금액을 입력해주세요');
      return;
    }
    setOptions({
      ...options,
      amounts: [...options.amounts, customAmount],
    });
    setCustomAmount('');
  };

  const handleConfirmSelection = async () => {
    try {
      if (!selectedStoreName || !selectedAmount) {
        return Alert.alert('가게명과 금액을 선택해주세요');
      }

      if (!storeUrl) throw new CustomError('촬영 후 업로드 실패');

      // 기존 데이터 삭제 사진은 남겨둠
      await softDeleteReceiptByDate(date);

      const receiptDb = await saveReceipt({
        date: date,
        created_at: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        type: 'launch',
        s3_url: storeUrl,
        store_name: selectedStoreName,
        payment_amount: selectedAmount,
        status: 'save',
      });

      if (!receiptDb) {
        throw new DatabaseError('DB 저장 실패');
      }

      if (navigation.canGoBack()) {
        navigation.goBack();
      }

      setShowSelectionUI(false);
    } catch (e) {
      console.error(e);
      setShowSelectionUI(false);
      Toast.show({
        type: 'error',
        text1: '촬영 후 DB 저장 실패',
        text2: '다시 시도해주세요.',
      });
    }
  };

  const handleClose = () => {
    setSelectedStoreName('');
    setSelectedAmount('');
    setOptions({
      storeNames: [],
      amounts: [],
    });
    setShowSelectionUI(false);
  };

  return (
    <SafeAreaView style={confirmStyles.selectionContainer}>
      <ScrollView style={confirmStyles.contentContainer}>
        <View style={confirmStyles.optionSection}>
          <View style={confirmStyles.header}>
            <Text style={confirmStyles.sectionTitle}>가게명 선택</Text>
            <TouchableOpacity style={confirmStyles.closeButton} onPress={handleClose}>
              <Text style={confirmStyles.addButtonText}>닫기</Text>
            </TouchableOpacity>
          </View>
          {options.storeNames.map((name, index) => (
            <TouchableOpacity
              key={`store-${index}`}
              style={[
                confirmStyles.optionButton,
                selectedStoreName === name && confirmStyles.selectedOption,
              ]}
              onPress={() => setSelectedStoreName(name)}
            >
              <Text style={confirmStyles.optionText}>{name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={confirmStyles.optionSection}>
          <Text style={confirmStyles.sectionTitle}>금액 선택</Text>
          {options.amounts.map((amount, index) => (
            <TouchableOpacity
              key={`amount-${index}`}
              style={[
                confirmStyles.optionButton,
                selectedAmount === amount && confirmStyles.selectedOption,
              ]}
              onPress={() => setSelectedAmount(amount)}
            >
              <Text style={confirmStyles.optionText}>{amount}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity onPress={() => setIsImageVisible(true)}>
          <Text style={confirmStyles.hyperLink}>선택한 이미지 다시보기</Text>
        </TouchableOpacity>

        <View style={confirmStyles.optionSection}>
          <View style={confirmStyles.inputContainer}>
            <TextInput
              style={confirmStyles.input}
              placeholder='가게명 직접 입력'
              value={customStoreName}
              onChangeText={text => {
                setCustomStoreName(text);
              }}
            />
            <TouchableOpacity style={confirmStyles.addButton} onPress={handleAddStoreName}>
              <Text style={confirmStyles.addButtonText}>추가</Text>
            </TouchableOpacity>
          </View>

          <View style={confirmStyles.inputContainer}>
            <TextInput
              style={confirmStyles.input}
              placeholder='금액 직접 입력'
              keyboardType='numeric'
              value={customAmount}
              onChangeText={text => {
                const numericValue = text.replace(/[^0-9]/g, '');
                const formattedValue = Number(numericValue).toLocaleString('ko-KR');
                setCustomAmount(formattedValue);
              }}
            />
            <TouchableOpacity style={confirmStyles.addButton} onPress={handleAddAmount}>
              <Text style={confirmStyles.addButtonText}>추가</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={confirmStyles.confirmButton} onPress={handleConfirmSelection}>
          <Text style={confirmStyles.confirmButtonText}>선택 완료</Text>
        </TouchableOpacity>
      </ScrollView>
      <ImageView
        images={[{uri: storeUrl}]}
        imageIndex={0}
        visible={isImageVisible}
        onRequestClose={() => setIsImageVisible(false)}
      />
    </SafeAreaView>
  );
};

export default SelectionUI;

const confirmStyles = StyleSheet.create({
  selectionContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 20,
  },
  optionSection: {
    marginBottom: 20,
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  optionButton: {
    padding: 10,
    marginVertical: 5,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    borderWidth: 0.4,
  },
  selectedOption: {
    backgroundColor: '#007AFF',
  },
  optionText: {
    fontSize: 16,
  },
  hyperLink: {
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 40,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 8,
    marginLeft: 10,
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: 'black',
    padding: 10,
    borderRadius: 8,
    justifyContent: 'center',
    marginBottom: 10,
  },
});

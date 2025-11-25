import {getReceiptByDate} from '@/db/init';
import {useBottomDrawerStore, useDateStore, useMarkedDatesStore} from '@/store/useStore';

import dayjs from 'dayjs';
import {useFocusEffect} from 'expo-router';
import React, {useCallback, useMemo} from 'react';
import {View} from 'react-native';

import {Calendar, LocaleConfig} from 'react-native-calendars';

LocaleConfig.locales['ko'] = {
  monthNames: [
    '01월',
    '02월',
    '03월',
    '04월',
    '05월',
    '06월',
    '07월',
    '08월',
    '09월',
    '10월',
    '11월',
    '12월',
  ],
  monthNamesShort: [
    '1월',
    '2월',
    '3월',
    '4월',
    '5월',
    '6월',
    '7월',
    '8월',
    '9월',
    '10월',
    '11월',
    '12월',
  ],
  dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
  dayNamesShort: ['일', '월', '화', '수', '목', '금', '토'],
};

LocaleConfig.defaultLocale = 'ko';

const MainCalendar = () => {
  const {setIsShow} = useBottomDrawerStore();
  const {markedDates, setMarkedDates} = useMarkedDatesStore();
  const {setDate, setCurrentMonth, currentMonth} = useDateStore();

  useFocusEffect(
    useCallback(() => {
      const fetchReceipts = async () => {
        const receipts = await getReceiptByDate(
          currentMonth.split('-')[0],
          currentMonth.split('-')[1],
        );
        setMarkedDates(receipts);
      };
      fetchReceipts();
    }, [currentMonth]),
  );

  const current = useMemo((): string => {
    if (currentMonth === dayjs().format('YYYY-MM')) {
      return dayjs().format('YYYY-MM-DD');
    }
    return dayjs(currentMonth).format('YYYY-MM-DD');
  }, [currentMonth]);

  if (!markedDates) return <View></View>;

  return (
    <Calendar
      onDayPress={day => {
        setDate(day.dateString);
        setIsShow(true);
      }}
      enableSwipeMonths={true}
      current={current}
      onMonthChange={month => {
        setCurrentMonth(dayjs(month.dateString).format('YYYY-MM'));
      }}
      markedDates={markedDates}
    />
  );
};

export default React.memo(MainCalendar);

import {Image, StyleSheet, View} from 'react-native';

import ParallaxScrollView from '@/components/ParallaxScrollView';
import {ThemedView} from '@/components/ThemedView';
import MainCalendar from '@/components/ui/calendar/MainCalendar';
import SelectionUI from '@/components/ui/camera/SelectionUI';
import BottomDrawer from '@/components/ui/drawer/CustomDrawer';
import {Spinner} from '@/components/ui/spinner';
import {useSelectionStore} from '@/store/useStore';
import {useState} from 'react';

export default function HomeScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const {showSelectionUI} = useSelectionStore();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Spinner size='small' color='primary' />
      </View>
    );
  }

  if (showSelectionUI) {
    return <SelectionUI />;
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{light: 'white', dark: '#1D3D47'}}
      headerImage={
        <Image source={require('@/assets/images/cat-receipt.jpeg')} style={styles.catLogo}></Image>
      }
    >
      <ThemedView>
        <MainCalendar />
      </ThemedView>
      <BottomDrawer setIsLoading={setIsLoading} />
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 6,
  },
  catLogo: {
    width: '100%',
    height: '90%',
    resizeMode: 'contain',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 8,
    gap: 6,
  },
  button: {
    backgroundColor: '#1D3D47',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    flex: 1,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
});

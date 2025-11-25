import {Dimensions, Image, StyleSheet, View, TouchableOpacity, SafeAreaView} from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import {Text} from '@/components/ui/text';
import {useState, useRef, memo, useMemo} from 'react';

const width = Dimensions.get('window').width;
const height = Dimensions.get('window').height;

const images = [
  require('@/assets/images/manuals/1-main1.png'),
  require('@/assets/images/manuals/2-main-modal.png'),
  require('@/assets/images/manuals/3-selection-ui.png'),
  require('@/assets/images/manuals/4-edit.jpg'),
];

const PaginationOverlay = memo(({currentIndex, total}: {currentIndex: number; total: number}) => {
  return (
    <View style={styles.paginationOverlay}>
      <View style={styles.paginationContainer}>
        <Text style={styles.pageIndicator}>
          {currentIndex + 1} / {total}
        </Text>
      </View>
    </View>
  );
});

export const CustomCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef(null);

  return (
    <SafeAreaView style={styles.container}>
      <Carousel
        loop={false}
        ref={carouselRef}
        width={width}
        data={images}
        onSnapToItem={index => setCurrentIndex(index)}
        renderItem={({item}) => (
          <View style={styles.imageContainer}>
            <Image
              source={item}
              style={{
                width: '100%',
                height: '90%',
                resizeMode: 'contain',
              }}
            />
            <PaginationOverlay currentIndex={currentIndex} total={images.length} />
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
    marginTop: 10,
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
    alignItems: 'center',
    paddingTop: 15,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
    top: '50%',
    left: 10,
    right: 10,
    transform: [{translateY: -25}],
  },
  navButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  paginationOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingVertical: 10,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    margin: 4,
  },
  paginationDotActive: {
    backgroundColor: 'white',
  },
  pageIndicator: {
    color: 'white',
    marginLeft: 10,
    fontSize: 14,
  },
});

import {CustomCarousel} from '@/components/ui/carousel/CustomCarousel';
import React from 'react';
import {StyleSheet} from 'react-native';

const Help = () => {
  return <CustomCarousel />;
};

export default Help;

const styles = StyleSheet.create({
  buttonContainer: {
    display: 'flex',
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

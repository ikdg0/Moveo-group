import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { VehicleType } from '../constants/vehicles';
import { useTheme } from '../hooks/useTheme';

const tiles = {
  hotel: [0, 0],
  brussels: [1, 0],
  premium: [0, 1],
  business: [1, 1],
  prestige: [0, 2],
  minibus: [1, 2],
} as const;

// One local sheet of six images. Inset each tile slightly to avoid seams.
export function Artwork({ name }: { name: keyof typeof tiles }) {
  const [x, y] = tiles[name];
  return (
    <View style={{ width: '100%', aspectRatio: 1.49, overflow: 'hidden' }}>
      <Image
        accessible={false}
        source={require('../../assets/collection.png')}
        resizeMode="stretch"
        fadeDuration={0}
        style={{
          position: 'absolute',
          width: '202%',
          height: '303%',
          left: x ? '-101.5%' : '-0.5%',
          top: y === 0 ? '-0.5%' : y === 1 ? '-101.5%' : '-202.5%',
        }}
      />
    </View>
  );
}

export function Reveal({ children }: React.PropsWithChildren) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!active) return;
        if (reduced) progress.setValue(1);
        else Animated.timing(progress, { toValue: 1, duration: 340, useNativeDriver: true }).start();
      })
      .catch(() => progress.setValue(1));
    return () => {
      active = false;
      progress.stopAnimation();
    };
  }, [progress]);
  return (
    <Animated.View
      style={{
        opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [9, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

export function FleetHero() {
  const { color, spacing } = useTheme();
  return (
    <View style={{ marginHorizontal: -spacing.lg }}>
      <Artwork name="hotel" />
      <LinearGradient
        style={StyleSheet.absoluteFill}
        colors={['rgba(0,0,0,.68)', 'transparent', 'transparent', color.background]}
        locations={[0, 0.36, 0.78, 1]}
      />
      <View style={{ position: 'absolute', top: 20, alignSelf: 'center' }}>
        <Reveal>
          <Text style={{ fontFamily: 'Moveo', fontSize: 24, letterSpacing: 8, color: 'white' }}>MOVEO</Text>
        </Reveal>
      </View>
    </View>
  );
}

import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface Props {
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ size = 'md' }: Props): React.ReactElement {
  const { color, font } = useTheme();
  const dim = size === 'lg' ? 44 : size === 'md' ? 32 : 24;
  return (
    <View style={[styles.row, { alignSelf: 'center', marginVertical: 16 }]}>
      <Image
        source={require('../../assets/logo.png')}
        style={{ width: dim, height: dim, borderRadius: dim / 2 }}
      />
      <Text
        style={[
          styles.wordmark,
          {
            fontSize: size === 'lg' ? 26 : size === 'md' ? 20 : 16,
            color: color.gold,
            fontFamily: font.display,
          },
        ]}
      >
        MOVEO
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wordmark: { letterSpacing: 4 },
});

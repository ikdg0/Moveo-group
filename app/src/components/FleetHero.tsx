import React from 'react';
import { Image } from 'react-native';

export function FleetHero() {
  return <Image source={require('../../assets/chauffeur.png')} accessible={false}
    style={{ width: '100%', aspectRatio: 3, borderRadius: 18, marginBottom: 20 }} />;
}

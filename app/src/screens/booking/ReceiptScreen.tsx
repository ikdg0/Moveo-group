import React from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PrimaryButton } from '../../components/PrimaryButton';
import { TravelTicket } from '../../components/TravelTicket';
import { Reveal } from '../../components/FleetHero';
import { Logo } from '../../components/Logo';

export function ReceiptScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Receipt'>) {
  return (
    <ScreenContainer scroll edges={['top', 'left', 'right', 'bottom']}>
      <Logo />
      <Reveal>
        <TravelTicket booking={route.params.booking} />
      </Reveal>
      <PrimaryButton
        label="Contacter Moveo"
        variant="outline"
        style={{ marginTop: 18 }}
        onPress={() => navigation.navigate('Main', { screen: 'Support' })}
      />
      <PrimaryButton
        label="Mes courses"
        variant="ghost"
        onPress={() => navigation.navigate('Main', { screen: 'History' })}
      />
    </ScreenContainer>
  );
}

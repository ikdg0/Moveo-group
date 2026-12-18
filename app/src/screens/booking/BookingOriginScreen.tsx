import { services } from '../../constants/services';
import { StepBar } from '../../components/StepBar';
import React, { useState } from 'react';
import { Alert, View, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TextField } from '../../components/TextField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useTheme } from '../../hooks/useTheme';
import { BookingStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<BookingStackParamList, 'BookingOrigin'>;

export function BookingOriginScreen({ navigation, route }: Props): React.ReactElement {
  const { color, font, spacing } = useTheme();
  const [origin,      setOrigin]      = useState(route.params?.origin ?? '');
  const [destination, setDestination] = useState(route.params?.destination ?? '');

  const next = () => {
    if (origin.trim().length < 2) { Alert.alert('Adresse de départ requise'); return; }
    navigation.navigate('BookingDetails', { service: route.params?.service, origin: origin.trim(), destination: destination.trim() });
  };

  return (
    <ScreenContainer scroll edges={['left','right','bottom']}>
      <StepBar current={1} labels={['Départ', 'Détails', 'Véhicule', 'Confirmation']} />
      <View style={{ paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xs }}>
        <Text style={{ color: color.gold, fontSize: font.size.xs, letterSpacing: 2, textTransform: 'uppercase' }}>{services[route.params?.service ?? 'transfer']}</Text>
        <Text style={{ color: color.text, fontSize: font.size.xxl, fontWeight: font.weight.bold }}>Point de départ</Text>
        <Text style={{ color: color.muted, fontSize: font.size.md }}>Saisissez l'adresse complète.</Text>
      </View>
      <View style={{ gap: spacing.md, marginBottom: spacing.xl }}>
        <TextField maxLength={255} label="Départ"                   leadingDot="gold"  placeholder="Avenue Louise 200, Bruxelles" value={origin}      onChangeText={setOrigin}      autoFocus />
        <TextField maxLength={255} label="Destination (optionnel)"  leadingDot="muted" placeholder="Aéroport BRU"                value={destination} onChangeText={setDestination} />
      </View>
      {route.params?.service === 'airport' && <View style={{ gap: 8, marginBottom: 16 }}>
        <PrimaryButton variant="outline" label="Vers Brussels Airport" onPress={() => setDestination('Brussels Airport, Zaventem')} />
        <PrimaryButton variant="outline" label="Depuis Brussels Airport" onPress={() => setOrigin('Brussels Airport, Zaventem')} />
      </View>}
      <PrimaryButton label="Continuer" onPress={next} />
    </ScreenContainer>
  );
}

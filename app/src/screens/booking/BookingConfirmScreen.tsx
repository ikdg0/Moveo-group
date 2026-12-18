import * as Haptics from 'expo-haptics';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { services, fare } from '../../constants/services';
import React, { useState } from 'react';
import { Alert, View, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StepBar } from '../../components/StepBar';
import { TextField } from '../../components/TextField';
import { useTheme } from '../../hooks/useTheme';
import { ColorPalette, font as fontTokens, spacing as spacingTokens } from '../../constants/theme';
import { BookingStackParamList } from '../../navigation/types';
import { bookingsApi } from '../../api/bookings';
import { VEHICLES } from '../../constants/vehicles';
import { apiErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<BookingStackParamList, 'BookingConfirm'>;

interface RowProps {
  label: string;
  value: string;
  dot?: 'gold' | 'muted';
  color: ColorPalette;
}

function Row({ label, value, dot, color }: RowProps): React.ReactElement {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacingTokens.md, paddingVertical: 4 }}>
      {dot ? <View style={{ width: 10, height: 10, borderRadius: 5, marginTop: 6, backgroundColor: dot === 'gold' ? color.gold : color.muted }} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={{ color: color.muted, fontSize: fontTokens.size.xs, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
        <Text style={{ color: color.text, fontSize: fontTokens.size.md, marginTop: 2 }} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

export function BookingConfirmScreen({ navigation, route }: Props): React.ReactElement {
  const { color, font, radius, spacing } = useTheme();
  const [notes,      setNotes]      = useState('');
  const [submitting, setSubmitting] = useState(false);
  const vehicle   = VEHICLES.find((v) => v.type === route.params.vehicleType);
  const scheduled = new Date(route.params.scheduledAt);

  const confirm = async () => {
    setSubmitting(true);
    try {
      const booking = await bookingsApi.create({
        service: route.params.service,
        hours: route.params.hours,
        expectedPrice: route.params.estimatedPrice,
        origin:      route.params.origin,
        destination: route.params.destination,
        scheduledAt: route.params.scheduledAt,
        passengers:  route.params.passengers,
        vehicleType: route.params.vehicleType,
        notes:       notes.trim() || undefined,
      });
      navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()?.replace('Receipt', {booking});
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      Alert.alert('Erreur', apiErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll edges={['left','right','bottom']}>
      <StepBar current={4} labels={['Départ', 'Détails', 'Véhicule', 'Confirmation']} />
      <View style={{ paddingTop: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs }}>
        <Text style={{ color: color.text, fontSize: font.size.xl, fontWeight: font.weight.bold }}>Récapitulatif</Text>
        <Text style={{ color: color.muted, fontSize: font.size.md }}>Vérifiez avant de confirmer.</Text>
      </View>

      <View style={{ backgroundColor: color.surface, borderColor: color.border, borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, gap: spacing.sm }}>
        <Row label="Départ"      value={route.params.origin}      dot="gold"  color={color} />
        <View style={{ height: 1, backgroundColor: color.border }} />
        <Row label="Destination" value={route.params.destination} dot="muted" color={color} />
      </View>

      <View style={{ backgroundColor: color.surface, borderColor: color.border, borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, gap: spacing.sm }}>
        <Row label="Service" value={services[route.params.service ?? 'transfer'] + (route.params.hours ? ' · ' + route.params.hours + ' h' : '')} color={color} />
        <Row label="Date"        value={scheduled.toLocaleDateString('fr-BE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })} color={color} />
        <View style={{ height: 1, backgroundColor: color.border }} />
        <Row label="Heure"      value={scheduled.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })} color={color} />
        <View style={{ height: 1, backgroundColor: color.border }} />
        <Row label="Passagers"  value={String(route.params.passengers)} color={color} />
        <View style={{ height: 1, backgroundColor: color.border }} />
        <Row label="Véhicule"   value={vehicle?.name ?? route.params.vehicleType} color={color} />
      </View>

      <View style={{ backgroundColor: color.surfaceElevated, borderColor: color.gold, borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg, gap: spacing.xs }}>
        <Text style={{ color: color.muted, fontSize: font.size.xs, letterSpacing: 2, textTransform: 'uppercase' }}>Total estimé</Text>
        <Text style={{ color: color.gold, fontSize: 31, fontFamily: font.display }}>{fare(route.params.estimatedPrice)}</Text>
        <Text style={{ color: color.muted, fontSize: font.size.xs }}>{route.params.estimatedPrice == null ? 'Cette demande ne confirme pas encore votre course.' : 'Le tarif final sera confirmé par Moveo.'}</Text>
      </View>

      <TextField label="Notes au chauffeur (facultatif)" maxLength={2000} placeholder={route.params.service === 'airport' ? 'Numéro de vol, bagages…' : route.params.service === 'business' ? 'Société, référence interne…' : 'Bagages, accès parking…'} value={notes} onChangeText={setNotes} multiline containerStyle={{ marginBottom: spacing.lg }} />
      <PrimaryButton label={route.params.estimatedPrice == null ? 'Demander un devis' : 'Confirmer la réservation'} onPress={confirm} loading={submitting} />
    </ScreenContainer>
  );
}

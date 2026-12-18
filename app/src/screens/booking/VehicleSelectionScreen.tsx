import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fare } from '../../constants/services';
import React, { useCallback, useState } from 'react';
import { Pressable, View, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StepBar } from '../../components/StepBar';
import { Loader } from '../../components/Loader';
import { ErrorState } from '../../components/ErrorState';
import { useTheme } from '../../hooks/useTheme';
import { BookingStackParamList } from '../../navigation/types';
import { VEHICLES, VehicleType } from '../../constants/vehicles';
import { bookingsApi } from '../../api/bookings';
import { EstimateItem } from '../../api/types';
import { apiErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<BookingStackParamList, 'VehicleSelection'>;

export function VehicleSelectionScreen({ navigation, route }: Props): React.ReactElement {
  const { color, font, radius, spacing } = useTheme();
  const [estimates, setEstimates] = useState<EstimateItem[] | null>(null);
  const [error,     setError]     = useState<string | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState<VehicleType | null>(null);

  const fetchEstimates = useCallback(async () => {
    setSelected(null); setLoading(true); setError(null);
    try { setEstimates(await bookingsApi.estimate({ service: route.params.service, hours: route.params.hours, origin: route.params.origin, destination: route.params.destination, passengers: route.params.passengers })); }
    catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  }, [route.params]);

  useFocusEffect(useCallback(() => { void fetchEstimates(); }, [fetchEstimates]));

  if (loading) return <Loader />;
  if (error)   return <ScreenContainer><ErrorState message={error} onRetry={fetchEstimates} /></ScreenContainer>;

  const priceOf = (t: VehicleType) => estimates?.find((e) => e.vehicleType === t)?.price ?? null;

  return (
    <ScreenContainer scroll edges={['left','right','bottom']}>
      <StepBar current={3} labels={['Départ', 'Détails', 'Véhicule', 'Confirmation']} />
      <View style={{ paddingTop: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs }}>
        <Text style={{ color: color.text, fontSize: font.size.xl, fontWeight: font.weight.bold }}>Choisissez votre véhicule</Text>
        <Text style={{ color: color.muted, fontSize: font.size.md }}>{estimates?.[0]?.km != null ? estimates[0].km.toFixed(1) + ' km · Tarifs indicatifs' : 'Moveo vous communiquera le tarif avant confirmation.'}</Text>
      </View>
      <View style={{ gap: spacing.md }}>
        {VEHICLES.filter(v => v.capacity >= route.params.passengers).map((v) => {
          const isSelected = selected === v.type;
          const disabled   = route.params.passengers > v.capacity;
          return (
            <Pressable accessibilityRole="radio" accessibilityState={{selected:isSelected}} key={v.type} disabled={disabled} onPress={() => setSelected(v.type)}
              style={({ pressed }) => ({
                flexDirection: 'row', backgroundColor: isSelected ? color.surfaceElevated : color.surface,
                borderColor: isSelected ? color.gold : color.border, borderWidth: 1, borderRadius: radius.lg,
                padding: spacing.lg, gap: spacing.md, opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
              })}>
              <View style={{ flex: 1, gap: 4 }}>
                <Ionicons name={v.type === 'minibus' ? 'bus-outline' : 'car-sport-outline'} size={26} color={color.gold} />
                <Text style={{ color: color.text, fontSize: font.size.lg, fontWeight: font.weight.semibold }}>{v.name}</Text>
                <Text style={{ color: color.muted, fontSize: font.size.sm }}>{v.tagline}</Text>
                <Text style={{ color: color.muted, fontSize: font.size.xs, marginTop: spacing.xs }}>{v.examples}</Text>
                <Text style={{ color: color.muted, fontSize: font.size.xs }}>
                  Jusqu'à {v.capacity} passager{v.capacity > 1 ? 's' : ''}{disabled ? ' · capacité insuffisante' : ''}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                <Text style={{ color: color.gold, fontSize: font.size.lg, fontWeight: font.weight.bold }}>{fare(priceOf(v.type))}</Text>
                <Text style={{ color: color.muted, fontSize: font.size.xs, letterSpacing: 1, textTransform: 'uppercase' }}>{isSelected ? 'Choisi' : 'Choisir'}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <PrimaryButton label={selected ? 'Continuer' : 'Sélectionnez un véhicule'} disabled={!selected}
        onPress={() => selected && navigation.navigate('BookingConfirm', { ...route.params, vehicleType: selected, estimatedPrice: priceOf(selected) })}
        style={{ marginTop: spacing.xl }} />
    </ScreenContainer>
  );
}

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fare } from '../../constants/services';
import React, { useCallback, useState } from 'react';
import { Pressable, View, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Artwork, Reveal } from '../../components/FleetHero';
import * as Haptics from 'expo-haptics';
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
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<VehicleType | null>(null);

  const fetchEstimates = useCallback(async () => {
    setSelected(null);
    setLoading(true);
    setError(null);
    try {
      setEstimates(
        await bookingsApi.estimate({
          service: route.params.service,
          hours: route.params.hours,
          origin: route.params.origin,
          destination: route.params.destination,
          passengers: route.params.passengers,
        }),
      );
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [route.params]);

  useFocusEffect(
    useCallback(() => {
      void fetchEstimates();
    }, [fetchEstimates]),
  );

  if (loading) return <Loader />;
  if (error)
    return (
      <ScreenContainer>
        <ErrorState message={error} onRetry={fetchEstimates} />
      </ScreenContainer>
    );

  const choices = VEHICLES.filter(
    (v) => v.capacity >= route.params.passengers && estimates?.some((e) => e.vehicleType === v.type),
  );
  const active = choices.find((v) => v.type === selected) ?? choices[0];
  const date = new Date(route.params.scheduledAt);
  if (!active)
    return (
      <ScreenContainer>
        <ErrorState message="Aucun véhicule disponible." onRetry={fetchEstimates} />
      </ScreenContainer>
    );
  const price = (type: VehicleType) => estimates?.find((e) => e.vehicleType === type)?.price ?? null;
  return (
    <ScreenContainer scroll edges={['left', 'right', 'bottom']}>
      <Text style={{ fontFamily: font.display, fontSize: 32, color: color.text }}>Votre véhicule</Text>
      <Text style={{ fontSize: 16, color: color.text }}>
        {route.params.origin} → {route.params.destination}
      </Text>
      <Text style={{ color: color.muted, marginTop: 5 }}>
        {date.toLocaleString('fr-BE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{' '}
        · {route.params.passengers} passager{route.params.passengers > 1 ? 's' : ''}
      </Text>
      <Reveal key={active.type}>
        <View style={{ overflow: 'hidden', marginVertical: 12, borderRadius: radius.lg }}>
          <Artwork name={active.type} />
        </View>
      </Reveal>
      <Text style={{ textAlign: 'center', color: color.muted, marginBottom: 14 }}>
        {active.examples} ou similaire
      </Text>
      <View style={{ gap: 10 }}>
        {choices.map((v) => {
          const chosen = active.type === v.type;
          return (
            <Pressable
              key={v.type}
              accessibilityRole="radio"
              accessibilityState={{ checked: chosen }}
              onPress={() => {
                setSelected(v.type);
                void Haptics.selectionAsync().catch(() => {});
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                borderWidth: 1,
                borderColor: chosen ? color.gold : color.border,
                backgroundColor: chosen ? color.surfaceElevated : color.surface,
                borderRadius: radius.md,
                padding: 10,
              }}
            >
              <View style={{ width: '26%', overflow: 'hidden', borderRadius: 8 }}>
                <Artwork name={v.type} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.display, fontSize: 19, color: color.text }}>{v.name}</Text>
                <Text style={{ fontSize: 14, color: color.muted }}>
                  {v.capacity} places · {fare(price(v.type))}
                </Text>
              </View>
              <Ionicons
                name={chosen ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={chosen ? color.gold : color.muted}
              />
            </Pressable>
          );
        })}
      </View>
      <Text style={{ color: color.muted, marginVertical: spacing.md }}>
        {price(active.type) == null
          ? 'Moveo vous communiquera le tarif avant confirmation.'
          : 'Tarifs estimés pour ce trajet.'}
      </Text>
      <PrimaryButton
        label={'Continuer · ' + active.name}
        onPress={() =>
          navigation.navigate('BookingConfirm', {
            ...route.params,
            vehicleType: active.type,
            estimatedPrice: price(active.type),
          })
        }
      />
    </ScreenContainer>
  );
}

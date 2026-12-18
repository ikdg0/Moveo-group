import { TravelTicket } from '../../components/TravelTicket';
import { Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PrimaryButton } from '../../components/PrimaryButton';
import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, View, Text } from 'react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ErrorState } from '../../components/ErrorState';
import { Loader } from '../../components/Loader';
import { useTheme } from '../../hooks/useTheme';
import { bookingsApi } from '../../api/bookings';
import { Booking } from '../../api/types';
import { apiErrorMessage } from '../../api/client';

export function RideHistoryScreen(): React.ReactElement {
  const { color, font, spacing } = useTheme();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setBookings(await bookingsApi.list());
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );
  const [busy, setBusy] = useState<string>();
  const cancel = (booking: Booking) =>
    Alert.alert(
      booking.status === 'pending' ? 'Annuler cette demande ?' : 'Annuler cette course ?',
      booking.origin + ' → ' + booking.destination,
      [
        { text: 'Retour', style: 'cancel' },
        {
          text: 'Annuler',
          style: 'destructive',
          onPress: async () => {
            setBusy(booking.id);
            try {
              await bookingsApi.cancel(booking.id);
              await load();
            } catch (e) {
              Alert.alert('Annulation impossible', apiErrorMessage(e));
            } finally {
              setBusy(undefined);
            }
          },
        },
      ],
    );

  if (loading) return <Loader />;
  if (error)
    return (
      <ScreenContainer>
        <ErrorState
          message={error}
          onRetry={() => {
            setLoading(true);
            load();
          }}
        />
      </ScreenContainer>
    );

  return (
    <ScreenContainer padded={false}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
        <Text style={{ color: color.text, fontSize: 31, fontFamily: font.display }}>Mes courses</Text>
        <Text style={{ color: color.muted, fontSize: font.size.md, marginBottom: spacing.lg }}>
          Historique de vos réservations.
        </Text>
      </View>
      <FlatList
        data={bookings ?? []}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, flexGrow: 1 }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        refreshControl={
          <RefreshControl
            tintColor={color.gold}
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
          />
        }
        ListEmptyComponent={
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: spacing.xxl,
              gap: spacing.sm,
            }}
          >
            <Text style={{ color: color.text, fontSize: font.size.lg, fontWeight: font.weight.semibold }}>
              Aucune course pour l'instant
            </Text>
            <Text style={{ color: color.muted, fontSize: font.size.md, textAlign: 'center' }}>
              Vos réservations apparaîtront ici.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ gap: 6 }}>
            <TravelTicket booking={item} compact />
            {item.status !== 'cancelled' && Date.parse(item.scheduledAt) > Date.now() && (
              <PrimaryButton
                variant="ghost"
                label={item.status === 'pending' ? 'Annuler la demande' : 'Annuler la course'}
                disabled={!!busy}
                loading={busy === item.id}
                onPress={() => cancel(item)}
              />
            )}
          </View>
        )}
      />
    </ScreenContainer>
  );
}

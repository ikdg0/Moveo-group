import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Booking } from '../api/types';
import { fare, services } from '../constants/services';
import { VEHICLES } from '../constants/vehicles';
import { useTheme } from '../hooks/useTheme';
import { Artwork } from './FleetHero';

const paper = '#F7EEDF';
const ink = '#231F19';
const statuses = { pending: 'En attente', confirmed: 'Confirmée', cancelled: 'Annulée' };

export function TravelTicket({ booking: b, compact = false }: { booking: Booking; compact?: boolean }) {
  const { color, font } = useTheme();
  const date = new Date(b.scheduledAt);
  const title =
    b.status === 'cancelled'
      ? 'Dossier annulé'
      : b.status === 'pending'
        ? 'Demande de devis'
        : 'Course confirmée';
  return (
    <View style={{ backgroundColor: paper, borderRadius: 21, overflow: 'hidden' }}>
      {!compact && (
        <View style={{ aspectRatio: 2.1, overflow: 'hidden' }}>
          <Artwork name="brussels" />
          <LinearGradient
            colors={['transparent', paper]}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
          />
        </View>
      )}
      <View style={{ paddingHorizontal: 21, paddingTop: compact ? 20 : 2, gap: 6 }}>
        <Text
          style={{
            alignSelf: 'flex-start',
            backgroundColor: b.status === 'cancelled' ? '#F0CACA' : '#E9D1A8',
            color: ink,
            borderRadius: 15,
            overflow: 'hidden',
            paddingHorizontal: 12,
            paddingVertical: 5,
          }}
        >
          {statuses[b.status]}
        </Text>
        {!compact && <Text style={{ color: ink, fontFamily: font.display, fontSize: 28 }}>{title}</Text>}
        <Text style={{ color: ink, fontSize: 16 }}>
          {date.toLocaleDateString('fr-BE', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </Text>
        <Text style={{ color: ink, fontSize: compact ? 24 : 36, fontFamily: font.display }}>
          {date.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })}
        </Text>
        {[b.origin, b.destination].map((place, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 4 }}>
            <Ionicons name={i ? 'location' : 'radio-button-off'} size={18} color={ink} />
            <Text style={{ flex: 1, color: ink, fontSize: 16, fontWeight: '500' }}>{place}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 14, marginHorizontal: -10 }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: color.background }} />
        <View style={{ flex: 1, height: 1, borderWidth: 1, borderColor: '#BFAD95', borderStyle: 'dashed' }} />
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: color.background }} />
      </View>
      <View style={{ paddingHorizontal: 21, paddingBottom: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: '32%', borderRadius: 9, overflow: 'hidden' }}>
            <Artwork name={b.vehicleType} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.display, color: ink, fontSize: 21 }}>
              {VEHICLES.find((v) => v.type === b.vehicleType)?.name}
            </Text>
            <Text style={{ color: ink }}>
              {b.passengers} passager{b.passengers > 1 ? 's' : ''} · {fare(b.estimatedPrice)}
            </Text>
          </View>
        </View>
        <Text style={{ color: ink, textAlign: 'center' }}>
          {services[b.service ?? 'transfer']}
          {b.hours ? ' · ' + b.hours + ' h' : ''}
        </Text>
        {b.status === 'pending' && (
          <Text style={{ color: ink, fontStyle: 'italic', textAlign: 'center' }}>
            Course à confirmer par Moveo
          </Text>
        )}
      </View>
    </View>
  );
}

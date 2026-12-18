import { FleetHero } from '../../components/FleetHero';
import { Ionicons } from '@expo/vector-icons';
import { Service } from '../../constants/services';
import React, { useState } from 'react';
import { Pressable, View, Text } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TextField } from '../../components/TextField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Logo } from '../../components/Logo';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { MainTabsParamList, RootStackParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabsParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

const ACTIONS = [
  { key: 'airport', icon: 'airplane-outline', title: 'Aéroport', subtitle: 'Départ ou arrivée' },
  { key: 'hourly', icon: 'time-outline', title: 'À l’heure', subtitle: 'Chauffeur dédié' },
  { key: 'business', icon: 'briefcase-outline', title: 'Business', subtitle: 'Voyage professionnel' },
  { key: 'longDistance', icon: 'navigate-outline', title: 'Longue distance', subtitle: 'Belgique et Europe' },
] as const;

export function HomeScreen({ navigation }: Props): React.ReactElement {
  const { color, font, radius, spacing } = useTheme();
  const user = useAuthStore((s) => s.user);
  const [origin,      setOrigin]      = useState('');
  const [destination, setDestination] = useState('');

  const startBooking = (service: Service = 'transfer') => navigation.navigate('Booking', { screen: 'BookingOrigin', params: { origin, destination, service } });

  return (
    <ScreenContainer scroll>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing.md, paddingBottom: spacing.lg }}>
        <Logo />
        <Text style={{ color: color.muted, fontSize: font.size.sm, flexShrink: 1 }} numberOfLines={1}>Bonjour, {user?.firstName ?? ''}</Text>
      </View>

      <FleetHero />
      <Text style={{ letterSpacing: -0.8, color: color.text, fontSize: font.size.xxl, fontWeight: font.weight.bold, marginBottom: spacing.lg }}>Où allons-nous ?</Text>

      <View style={{ backgroundColor: color.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, padding: spacing.lg, gap: spacing.md }}>
        <TextField leadingDot="gold" placeholder="Adresse de départ" value={origin} onChangeText={setOrigin} />
        <View style={{ height: 1, backgroundColor: color.border }} />
        <TextField leadingDot="muted" placeholder="Destination" value={destination} onChangeText={setDestination} />
        <PrimaryButton label="Calculer le tarif" onPress={() => startBooking()} style={{ marginTop: spacing.sm }} />
      </View>

      <Text style={{ color: color.muted, fontSize: font.size.xs, letterSpacing: 2, textTransform: 'uppercase', marginTop: spacing.xxl, marginBottom: spacing.md }}>Nos services</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {ACTIONS.map((a) => (
          <Pressable key={a.key} accessibilityRole="button" onPress={() => startBooking(a.key)}
            style={({ pressed }) => ({
              width: '46%', flexGrow: 1,
              backgroundColor: color.surface, borderColor: pressed ? color.gold : color.border,
              borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg,
              gap: spacing.sm, minHeight: 108, opacity: pressed ? 0.9 : 1,
            })}>
            <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
              <Ionicons name={a.icon} size={25} color={color.gold} />
              <Ionicons name="arrow-forward" size={16} color={color.muted} />
            </View>
            <Text style={{ color: color.text, fontSize: font.size.md, fontWeight: font.weight.semibold }}>{a.title}</Text>
            <Text style={{ color: color.muted, fontSize: font.size.sm }}>{a.subtitle}</Text>
          </Pressable>
        ))}
      </View>
    </ScreenContainer>
  );
}

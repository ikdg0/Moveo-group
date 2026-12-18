import { FleetHero } from '../../components/FleetHero';
import { Ionicons } from '@expo/vector-icons';
import { Service } from '../../constants/services';
import React, { useState } from 'react';
import { Pressable, View, Text, TextInput } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PrimaryButton } from '../../components/PrimaryButton';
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
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  const startBooking = (service: Service = 'transfer') =>
    navigation.navigate('Booking', { screen: 'BookingOrigin', params: { origin, destination, service } });

  return (
    <ScreenContainer scroll>
      <FleetHero />
      <Text style={{ color: color.muted, fontSize: 16, marginTop: 8 }}>Bonjour {user?.firstName}</Text>
      <Text style={{ fontFamily: font.display, color: color.text, fontSize: 32, marginBottom: 16 }}>
        Où allons-nous ?
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: color.border,
          backgroundColor: color.surface,
          paddingHorizontal: 12,
        }}
      >
        <View style={{ alignItems: 'center', marginRight: 10 }}>
          <Ionicons name="ellipse" size={11} color={color.gold} />
          <View style={{ width: 1, height: 34, backgroundColor: color.goldDim }} />
          <Ionicons name="location" size={17} color={color.gold} />
        </View>
        <View style={{ flex: 1 }}>
          {(['Départ', 'Destination'] as const).map((label, i) => (
            <TextInput
              key={label}
              accessibilityLabel={label}
              value={i ? destination : origin}
              onChangeText={i ? setDestination : setOrigin}
              maxLength={255}
              placeholder={label}
              placeholderTextColor={color.muted}
              selectionColor={color.gold}
              style={{
                minHeight: 54,
                fontSize: 16,
                color: color.text,
                borderTopWidth: i,
                borderColor: color.border,
              }}
            />
          ))}
        </View>
        <Pressable
          accessibilityLabel="Inverser le trajet"
          accessibilityRole="button"
          onPress={() => {
            setDestination(origin);
            setOrigin(destination);
          }}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: color.surfaceElevated,
          }}
        >
          <Ionicons name="swap-vertical" size={21} color={color.text} />
        </Pressable>
      </View>
      <PrimaryButton label="Préparer le trajet  →" onPress={() => startBooking()} style={{ marginTop: 16 }} />
      <View style={{ flexDirection: 'row', marginTop: spacing.xl }}>
        {ACTIONS.map((a) => (
          <Pressable
            key={a.key}
            accessibilityHint={a.subtitle}
            accessibilityRole="button"
            onPress={() => startBooking(a.key)}
            style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: 8, opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name={a.icon} size={27} color={color.gold} />
            <Text style={{ color: color.text, fontSize: 13, textAlign: 'center' }}>{a.title}</Text>
          </Pressable>
        ))}
      </View>
    </ScreenContainer>
  );
}

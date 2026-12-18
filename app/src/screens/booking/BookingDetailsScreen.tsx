import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, View, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TextField } from '../../components/TextField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StepBar } from '../../components/StepBar';
import { useTheme } from '../../hooks/useTheme';
import { BookingStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<BookingStackParamList, 'BookingDetails'>;

export function BookingDetailsScreen({ navigation, route }: Props): React.ReactElement {
  const { color, font, radius, spacing, isDark } = useTheme();
  const def = useMemo(() => { const d = new Date(); d.setHours(d.getHours() + 2, 0, 0, 0); return d; }, []);
  const [destination, setDestination] = useState(route.params.destination);
  const [scheduled, setScheduled] = useState(def);
  const [picker, setPicker] = useState<'date' | 'time'>();
  const [hours, setHours] = useState(3);
  const { service, origin } = route.params;
  const hourly = service === 'hourly';
  const [passengers,  setPassengers]  = useState(1);

  const next = () => {
    const end = destination.trim() || (hourly ? 'Itinéraire libre' : '');
    if (end.length < 2) return Alert.alert('Destination requise');
    if (!hourly && end.toLowerCase() === origin.toLowerCase()) return Alert.alert('Choisissez deux adresses différentes.');
    if (scheduled.getTime() <= Date.now()) return Alert.alert('Choisissez une date à venir.');
    navigation.navigate('VehicleSelection', { origin, destination: end, scheduledAt: scheduled.toISOString(),
      passengers, service, hours: hourly ? hours : undefined });
  };

  return (
    <ScreenContainer scroll edges={['left','right','bottom']}>
      <StepBar current={2} labels={['Départ', 'Détails', 'Véhicule', 'Confirmation']} />
      <View style={{ paddingTop: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs }}>
        <Text style={{ color: color.text, fontSize: font.size.xl, fontWeight: font.weight.bold }}>Détails du trajet</Text>
        <Text style={{ color: color.muted, fontSize: font.size.md }}>Quand et où ?</Text>
      </View>

      {/* Itinéraire */}
      <View style={{ backgroundColor: color.surface, borderRadius: radius.lg, borderColor: color.border, borderWidth: 1, padding: spacing.lg, gap: spacing.md, marginBottom: spacing.lg }}>
        <Text style={{ color: color.muted, fontSize: font.size.xs, letterSpacing: 1, textTransform: 'uppercase' }}>Itinéraire</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.gold }} />
          <Text style={{ color: color.text, fontSize: font.size.md, flex: 1 }} numberOfLines={1}>{route.params.origin}</Text>
        </View>
        <View style={{ width: 1, height: 14, backgroundColor: color.border, marginLeft: 5 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.muted }} />
          <View style={{ flex: 1 }}>
            <TextField maxLength={255} placeholder={hourly ? "Itinéraire libre" : "Destination"} value={destination} onChangeText={setDestination} />
          </View>
        </View>
      </View>

      <View style={{ flexDirection:'row', gap:12 }}>
        {(['date','time'] as const).map(mode => (
          <Pressable key={mode} accessibilityRole="button" onPress={() => setPicker(mode)}
            style={{ flex:1, backgroundColor:color.surface, padding:14, gap:8, borderRadius:radius.md }}>
            <Ionicons name={mode === 'date' ? 'calendar-outline' : 'time-outline'} color={color.gold} size={20} />
            <Text style={{ color:color.text, fontSize:16 }}>{mode === 'date'
              ? scheduled.toLocaleDateString('fr-BE',{day:'numeric', month:'short',year:'numeric'})
              : scheduled.toLocaleTimeString('fr-BE',{hour:'2-digit',minute:'2-digit'})}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={{color:color.muted, marginTop:8}}>Heure locale de votre téléphone</Text>
      {picker && <>
        <DateTimePicker value={scheduled} mode={picker} is24Hour
          minimumDate={picker === 'date' ? new Date() : undefined}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          themeVariant={isDark ? 'dark' : 'light'}
          onChange={(event, value) => {
            if (Platform.OS !== 'ios') setPicker(undefined);
            if (event.type === 'set' && value) setScheduled(value);
          }} />
        {Platform.OS === 'ios' && <PrimaryButton label="Valider" variant="ghost" onPress={() => setPicker(undefined)} />}
      </>}
      {hourly && <View style={{ flexDirection:'row', gap:8, marginTop:18 }}>
        {[3,5,8].map(n => <PrimaryButton key={n} style={{flex:1}} label={n + ' h'}
          variant={hours === n ? 'gold' : 'outline'} onPress={() => setHours(n)} />)}
      </View>}

      {/* Passagers */}
      <Text style={{ color: color.muted, fontSize: font.size.xs, letterSpacing: 2, textTransform: 'uppercase', marginTop: spacing.xl, marginBottom: spacing.sm }}>Passagers</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: color.surface, borderColor: color.border, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md }}>
        <Pressable style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: color.background, borderColor: color.gold, borderWidth: 1, alignItems: 'center', justifyContent: 'center' }} onPress={() => setPassengers((p) => Math.max(1, p - 1))}>
          <Text style={{ color: color.gold, fontSize: font.size.xl, fontWeight: font.weight.bold }}>−</Text>
        </Pressable>
        <Text style={{ color: color.text, fontSize: font.size.xl, fontWeight: font.weight.semibold }}>{passengers}</Text>
        <Pressable style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: color.background, borderColor: color.gold, borderWidth: 1, alignItems: 'center', justifyContent: 'center' }} onPress={() => setPassengers((p) => Math.min(7, p + 1))}>
          <Text style={{ color: color.gold, fontSize: font.size.xl, fontWeight: font.weight.bold }}>+</Text>
        </Pressable>
      </View>

      <PrimaryButton label="Choisir un véhicule" onPress={next} style={{ marginTop: spacing.xl }} />
    </ScreenContainer>
  );
}

import type { Booking } from '../api/types';
import { NavigatorScreenParams } from '@react-navigation/native';
import { ServiceOptions } from '../constants/services';
import { VehicleType } from '../constants/vehicles';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type BookingStackParamList = {
  BookingOrigin: ServiceOptions & { origin?: string; destination?: string } | undefined;
  BookingDetails: ServiceOptions & { origin: string; destination: string };
  VehicleSelection: ServiceOptions & {
    origin: string;
    destination: string;
    scheduledAt: string;
    passengers: number;
  };
  BookingConfirm: ServiceOptions & {
    origin: string;
    destination: string;
    scheduledAt: string;
    passengers: number;
    vehicleType: VehicleType;
    estimatedPrice: number | null;
  };
};

export type MainTabsParamList = {
  Home: undefined;
  History: undefined;
  Support: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Receipt: {booking: Booking};
  Main: NavigatorScreenParams<MainTabsParamList>;
  Booking: NavigatorScreenParams<BookingStackParamList>;
};

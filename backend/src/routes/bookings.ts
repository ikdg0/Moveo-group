import { Router } from 'express';
import { z } from 'zod';
import { Booking } from '../models/Booking';
import { User } from '../models/User';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errors';
import { estimatePrice, distanceKm, checkCapacity } from '../utils/pricing';
import { sendBookingConfirmation, notifyCancellation } from '../utils/email';

const router = Router();

const VEHICLES = ['premium', 'business', 'prestige', 'minibus'] as const;

const trip = {
  origin: z.string().trim().min(2).max(255),
  destination: z.string().trim().min(2).max(255),
  passengers: z.number().int().min(1).max(7),
  service: z.enum(['transfer', 'airport', 'business', 'longDistance', 'hourly']).default('transfer'),
  hours: z.number().int().min(1).max(24).optional(),
};
const EstimateSchema = z.object({
  ...trip, passengers: trip.passengers.default(1), vehicleType: z.enum(VEHICLES).optional(),
});
const CreateSchema = z.object({
  ...trip, vehicleType: z.enum(VEHICLES), scheduledAt: z.string().datetime(),
  notes: z.string().trim().max(2000).optional(),
  expectedPrice: z.number().nonnegative().nullable().optional(),
});

async function routeDistance(body: z.infer<typeof EstimateSchema>) {
  if (body.vehicleType && !checkCapacity(body.vehicleType, body.passengers))
    throw new HttpError(400, 'Capacité insuffisante.');
  if (body.service === 'hourly') {
    if (!body.hours) throw new HttpError(400, 'Durée requise.');
    return null;
  }
  if (body.origin.toLowerCase() === body.destination.toLowerCase())
    throw new HttpError(400, 'Choisissez deux adresses différentes.');
  return distanceKm(body.origin, body.destination);
}

router.post('/estimate', requireAuth, async (req, res, next) => {
  try {
    const body = EstimateSchema.parse(req.body);
    const km = await routeDistance(body);
    if (body.vehicleType) res.json(estimatePrice(body.vehicleType, km));
    else res.json({ estimates: VEHICLES.filter(v => checkCapacity(v, body.passengers)).map(v => estimatePrice(v, km)) });
  } catch (e) { next(e); }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const body = CreateSchema.parse(req.body);
    if (Date.parse(body.scheduledAt) <= Date.now()) throw new HttpError(400, 'Choisissez une date à venir.');
    const { price } = estimatePrice(body.vehicleType, await routeDistance(body));
    if (body.expectedPrice !== undefined && price !== body.expectedPrice)
      throw new HttpError(409, 'Tarif actualisé. Revenez au choix du véhicule pour recalculer.');
    const user = await User.findById(userId).lean();
    if (!user) throw new HttpError(401, 'Compte introuvable.');

    const booking = await Booking.create({
      userId,
      status: price === null ? 'pending' : 'confirmed',
      service: body.service,
      hours: body.service === 'hourly' ? body.hours : undefined,
      vehicleType: body.vehicleType,
      originText: body.origin,
      destinationText: body.destination,
      scheduledAt: new Date(body.scheduledAt),
      passengers: body.passengers,
      estimatedPrice: price,
      notes: body.notes,
    });

    sendBookingConfirmation({
        reference: String(booking._id),
        service: body.service,
        hours: booking.hours,
        passengers: body.passengers,
        notes: body.notes,
        phone: user.phone,
        to: user.email,
        firstName: user.firstName,
        origin: body.origin,
        destination: body.destination,
        scheduledAt: new Date(body.scheduledAt),
        vehicleType: body.vehicleType,
        price,
    }).catch(() => console.error('[email] delivery failed', booking._id));

    res.status(201).json({ booking: mapBooking(booking) });
  } catch (e) {
    next(e);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const bookings = await Booking.find({ userId }).sort({ scheduledAt: -1 }).lean();
    res.json({ bookings: bookings.map(mapBooking) });
  } catch (e) {
    next(e);
  }
});

router.patch('/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) throw new HttpError(400, 'Identifiant invalide.');
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params['id'], userId, scheduledAt: { $gt: new Date() }, status: { $ne: 'cancelled' } },
      { status: 'cancelled' },
      { new: true },
    );
    if (!booking) throw new HttpError(404, 'Booking not found');
    notifyCancellation(String(booking._id)).catch(() => console.error('[email] cancellation failed', booking._id));
    res.json({ booking: mapBooking(booking) });
  } catch (e) {
    next(e);
  }
});

function mapBooking(b: {
  _id: unknown;
  status?: string;
  vehicleType?: string;
  originText?: string;
  destinationText?: string;
  scheduledAt?: Date;
  passengers?: number;
  service?: string;
  hours?: number;
  estimatedPrice?: number | null;
  notes?: string;
  createdAt?: Date;
}) {
  return {
    id: String(b._id),
    status: b.status,
    service: b.service ?? "transfer",
    hours: b.hours,
    vehicleType: b.vehicleType,
    origin: b.originText,
    destination: b.destinationText,
    scheduledAt: b.scheduledAt,
    passengers: b.passengers,
    estimatedPrice: b.estimatedPrice,
    notes: b.notes ?? null,
    createdAt: b.createdAt,
  };
}

export default router;

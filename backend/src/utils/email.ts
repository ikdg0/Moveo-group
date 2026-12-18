import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../env';

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (transporter) return transporter;
  if (!env.sendgridApiKey) return null;
  transporter = nodemailer.createTransport({
    host: 'smtp.sendgrid.net',
    port: 587,
    auth: { user: 'apikey', pass: env.sendgridApiKey },
  });
  return transporter;
}

export async function sendBookingConfirmation(args: {
  reference: string;
  service: string;
  hours?: number;
  passengers: number;
  notes?: string;
  phone: string;
  to: string;
  firstName: string;
  origin: string;
  destination: string;
  scheduledAt: Date;
  vehicleType: string;
  price: number | null;
}): Promise<void> {
  const t = getTransporter();
  if (!t) return;
  const subject = args.price === null ? 'Demande de devis reçue · Moveo' : 'Réservation confirmée · Moveo';
  const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const html = `
    <div style="font-family:Arial,sans-serif;background:#0A0A0A;color:#FFF;padding:24px;">
      <h2 style="color:#C8A96A;margin:0 0 12px;">${subject}</h2>
      <p>Bonjour ${escape(args.firstName)},</p>
      <p>${args.price === null ? 'Votre demande est enregistrée. La course reste à confirmer.' : 'Votre course est enregistrée.'}</p>
      <p>Référence ${args.reference} · ${args.passengers} passager(s) ${args.hours ? '· ' + args.hours + ' h' : ''}</p>
      <table style="border-collapse:collapse;margin-top:12px;">
        <tr><td style="padding:6px 12px;color:#888;">Départ</td><td>${escape(args.origin)}</td></tr>
        <tr><td style="padding:6px 12px;color:#888;">Destination</td><td>${escape(args.destination)}</td></tr>
        <tr><td style="padding:6px 12px;color:#888;">Date</td><td>${args.scheduledAt.toLocaleString('fr-BE', { timeZone: 'Europe/Brussels' })} (Bruxelles)</td></tr>
        <tr><td style="padding:6px 12px;color:#888;">Véhicule</td><td>${args.vehicleType}</td></tr>
        <tr><td style="padding:6px 12px;color:#888;">Prix estimé</td><td style="color:#C8A96A;font-weight:bold;">${args.price === null ? 'Sur devis' : args.price.toFixed(2) + ' €'}</td></tr>
      </table>
      <p style="margin-top:18px;color:#888;">Moveo Group — +32 2 897 18 40 — info@moveogroup.be</p>
    </div>
  `;
  const messages = [t.sendMail({ from: env.emailFrom, to: args.to, subject, html })];
  if (process.env.BOOKINGS_EMAIL) {
    messages.push(t.sendMail({
      from: env.emailFrom, to: process.env.BOOKINGS_EMAIL,
      subject: subject + ' · ' + args.service + ' · ' + args.reference,
      html: html + '<p>' + escape([args.to, args.phone, args.notes].join(' · ')) + '</p>',
    }));
  }
  await Promise.all(messages);
}

export async function notifyCancellation(reference: string) {
  const t = getTransporter();
  if (t && process.env.BOOKINGS_EMAIL) {
    await t.sendMail({ from: env.emailFrom, to: process.env.BOOKINGS_EMAIL,
      subject: 'Annulation Moveo · ' + reference, text: 'Annulation du dossier ' + reference });
  }
}

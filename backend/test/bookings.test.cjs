const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const { once } = require('node:events');
process.env.SENDGRID_API_KEY = '';
process.env.GOOGLE_ROUTES_API_KEY = '';
const { createApp } = require('../dist/app');

test('Parcours client sur MongoDB local isolé', async t => {
  await mongoose.connect('mongodb://127.0.0.1:27017/moveo_test_' + randomUUID(), { serverSelectionTimeoutMS: 3000 });
  const server = createApp().listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await once(server, 'listening');
  const request = global.fetch;
  let token;
  async function call(path, body, status = 200, method = body ? 'POST' : 'GET') {
    const res = await request('http://127.0.0.1:' + server.address().port + '/api/v1/' + path, {
      method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, status, path);
    return res.json();
  }
  const user = { firstName:'Anne', lastName:'Test', phone:'00000000', email:'a@example.invalid', password:randomUUID() };
  const trip = { origin:'Bruxelles', destination:'Namur', passengers:2, vehicleType:'premium',
    scheduledAt:new Date(Date.now() + 86400000).toISOString() };
  await t.test('Authentification, profil et session', async () => {
    await call('bookings/estimate', trip, 401);
    await call('auth/register', user, 201);
    const { refreshToken } = await call('auth/login', user);
    token = (await call('auth/refresh', { refreshToken })).accessToken;
    await call('users/me', {firstName:'Marie'}, 200, 'PATCH');
    assert.equal((await call('users/me')).user.firstName, 'Marie');
  });
  await t.test('Adresses, date, capacité et durée', async () => {
    for (const change of [{origin:trip.destination}, {scheduledAt:new Date(0).toISOString()},
      {passengers:4}, {service:'hourly'}]) await call('bookings', {...trip,...change}, 400);
    const {estimates} = await call('bookings/estimate',{...trip, vehicleType:undefined, passengers:7});
    assert.deepEqual(estimates.map(e => e.vehicleType), ['minibus']);
  });
  let id;
  await t.test('Devis sans clé et demande horaire', async () => {
    assert.equal((await call('bookings/estimate',trip)).price,null);
    const { booking } = await call('bookings',{...trip, service:'hourly', hours:5, expectedPrice:null},201);
    assert.equal(booking.status,'pending');
    assert.equal(booking.hours,5);
    assert.equal(booking.estimatedPrice,null);
    id = booking.id;
  });
  await t.test('Routes simulé, tarif recalculé et panne du fournisseur', async () => {
    process.env.GOOGLE_ROUTES_API_KEY = 'test';
    t.mock.method(global,'fetch',async () => Response.json({routes:[{distanceMeters:12500}]}));
    const { price } = await call('bookings/estimate',trip);
    assert.equal(price,62.5);
    await call('bookings',{...trip,expectedPrice:1},409);
    const { booking } = await call('bookings',{...trip,expectedPrice:price},201);
    assert.equal(booking.status,'confirmed');
    assert.equal(booking.estimatedPrice,price);
    global.fetch.mock.mockImplementation(async () => new Response(null,{status:503}));
    assert.equal((await call('bookings/estimate',trip)).price,null);
  });
  await t.test('Historique privé et annulation unique', async () => {
    const owner = token;
    token = (await call('auth/register',{...user,email:'b@example.invalid'},201)).accessToken;
    assert.equal((await call('bookings')).bookings.length,0);
    const cancel = (status) => call('bookings/' + id + '/cancel',{},status,'PATCH');
    await cancel(404);
    token = owner;
    assert.equal((await call('bookings')).bookings.length,2);
    assert.equal((await cancel(200)).booking.status,'cancelled');
    await cancel(404);
  });
});

test('Courriels de devis et annulation avec SMTP simulé', async t => {
  const { env } = require('../dist/env');
  const { sendBookingConfirmation, notifyCancellation } = require('../dist/utils/email');
  const sent = [];
  env.sendgridApiKey = 'test';
  process.env.BOOKINGS_EMAIL = 'team@example.invalid';
  t.mock.method(require('nodemailer'), 'createTransport', () => ({
    sendMail: async message => sent.push(message),
  }));
  await sendBookingConfirmation({
    to:'client@example.invalid', firstName:'Anne', origin:'<adresse>', destination:'Namur',
    scheduledAt:new Date(), vehicleType:'premium', price:null, reference:'ABC',
    passengers:2, service:'hourly', hours:3, phone:'00000000', notes:'<note>',
  });
  await notifyCancellation('ABC');
  assert.equal(sent.length,3);
  assert.match(sent[0].html,/&lt;adresse&gt;/);
  assert.match(sent[0].subject,/devis/);
  assert.match(sent[1].html,/&lt;note&gt;/);
  assert.equal(sent[1].to,process.env.BOOKINGS_EMAIL);
  assert.match(sent[2].subject,/Annulation.*ABC/);
});

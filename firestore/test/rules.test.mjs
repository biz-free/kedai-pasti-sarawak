// Ujian Firestore Rules (kad #64). Jalankan: cd firestore && npm i && npm test (perlu Java + emulator Firestore).
import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, getDocs, collection } from 'firebase/firestore';

const R = (c, id) => ['artifacts', 'kedai-pasti-sarawak', 'public', 'data', c, id];
let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pasti', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') } }); });
after(async () => { await env.cleanup(); });
const as = (uid, claims) => env.authenticatedContext(uid, claims).firestore();
const admin = () => as('adm', { admin: true });
const cust = () => as('c1', {});
const agent = () => as('ag1', { role: 'agent' });
const anon = () => env.unauthenticatedContext().firestore();

test('produk: admin tulis, ejen/pelanggan tidak, semua baca', async () => {
  await assertSucceeds(setDoc(doc(admin(), ...R('products', 'p1')), { name: 'x', price: 1 }));
  await assertFails(setDoc(doc(agent(), ...R('products', 'p2')), { name: 'x' }));
  await assertFails(setDoc(doc(cust(), ...R('products', 'p3')), { name: 'x' }));
  await assertSucceeds(getDoc(doc(anon(), ...R('products', 'p1'))));
});
test('tetapan (meta): hanya admin tulis', async () => {
  await assertSucceeds(setDoc(doc(admin(), ...R('meta', 'siteContent')), { a: 1 }));
  await assertFails(setDoc(doc(agent(), ...R('meta', 'siteContent')), { a: 2 }));
});
test('tempahan: pelanggan cipta sendiri sahaja; ubah status admin sahaja', async () => {
  const ok = { customerId: 'c1', status: 'Baru', paymentStatus: 'Belum Disahkan' };
  await assertSucceeds(setDoc(doc(cust(), ...R('orders', 'o1')), ok));
  await assertFails(setDoc(doc(cust(), ...R('orders', 'o2')), { ...ok, customerId: 'lain' }));
  await assertFails(setDoc(doc(cust(), ...R('orders', 'o3')), { ...ok, status: 'Selesai' }));
  await assertFails(updateDoc(doc(cust(), ...R('orders', 'o1')), { status: 'Selesai' }));
  await assertSucceeds(updateDoc(doc(admin(), ...R('orders', 'o1')), { status: 'Diproses' }));
  await assertSucceeds(getDoc(doc(cust(), ...R('orders', 'o1'))));
  await assertFails(getDoc(doc(as('c2', {}), ...R('orders', 'o1'))));
});
test('kupon: get awam, senarai & tulis admin sahaja', async () => {
  await assertSucceeds(setDoc(doc(admin(), ...R('coupons', 'RAYA10')), { value: 10 }));
  await assertSucceeds(getDoc(doc(cust(), ...R('coupons', 'RAYA10'))));
  await assertFails(getDocs(collection(cust(), ...R('coupons', 'x').slice(0, 4), 'coupons')));
  await assertFails(setDoc(doc(agent(), ...R('coupons', 'X')), { value: 99 }));
});
test('events/perf: cipta oleh pengguna log masuk, baca admin sahaja', async () => {
  await assertSucceeds(setDoc(doc(cust(), ...R('events', 'e1')), { name: 'checkout_view', at: 1 }));
  await assertFails(getDoc(doc(cust(), ...R('events', 'e1'))));
  await assertSucceeds(getDoc(doc(admin(), ...R('events', 'e1'))));
  await assertFails(setDoc(doc(anon(), ...R('events', 'e2')), { name: 'x' }));
  await assertSucceeds(setDoc(doc(cust(), ...R('perf', 'p1')), { build: 'b1', type: 'vitals' }));
  await assertFails(updateDoc(doc(cust(), ...R('perf', 'p1')), { build: 'b2' }));
});
test('akaun ejen/kawasan: tiada akses klien', async () => {
  await assertFails(getDoc(doc(agent(), ...R('agents', 'A1'))));
  await assertFails(getDoc(doc(cust(), ...R('kawasanAccounts', 'K1'))));
});

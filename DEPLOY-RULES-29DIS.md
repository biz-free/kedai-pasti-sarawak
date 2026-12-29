# Arahan deploy Pasti (29 Dis 2026) — rules r2 + function #44/#45

Semua langkah dibuat oleh Amirul. Kod sudah di `master`; yang di bawah ini memasang bahagian Firebase.

## A. Firestore Rules (WAJIB dahulu, selamat, boleh dipulihkan)
1. Firebase Console → projek **pasti-sarawak** → Firestore Database → **Rules**.
2. Salin SIMPAN rules lama (rujukan: `~/work/pasti-rules/firestore.rules`, versi 23 Dis).
3. Tampal SELURUH fail `firestore/firestore.rules` (bermula `// RULES_VERSION: 2026-12-29-r2`) → **Publish**.
   Jika ada ralat "Unexpected", pastikan tampal fail penuh, bukan sebahagian.
4. Beza daripada rules live: fungsi `isAdmin/signedIn/smallDoc`; `orders` create dihadkan kepada `customerId == uid`
   (kedai guna `submitOrder`, jadi tidak terjejas); blok baharu `coupons`, `events`, `perf`, `clientErrors`.
5. Ujian selepas Publish (5 min): buka kedai → buat tempahan ujian → semak tempahan masuk;
   log masuk admin → kad Prestasi / Ralat Klien / Status Rules boleh dibuka; tekan "Tandakan rules dideploy".
6. Jika tempahan gagal: Rules → History → pulihkan versi 23 Dis.

## B. Cloud Functions (#44 resit token, #45 kupon) — BELUM perlu untuk kad lain
Patch di `backend-patches/44-resit-token.js` dan `45-kupon.js` perlu disunting ke repo `functions/index.js`
(bukan dalam repo kedai ini), `firebase deploy --only functions:submitOrder,functions:attachOrderReceipt`.
Saya boleh sediakan patch penuh jika Amirul beri akses repo functions. Sehingga itu:
- Pautan resit (#44) dan kupon (#45) kekal tidak aktif; `couponsEnabled` JANGAN dibuka.

## C. #100 (separa)
Tiada rules/function baharu. Butang "Beritahu saya bila ada stok" ialah pautan wa.me; senarai "Sedia Dihubungi
Semula" ejen membaca data tempahan sedia ada. Aktif sebaik sahaja kod kedai di-deploy (Netlify/hosting biasa).

## D. Deploy kod kedai
Selepas A lulus: deploy `master` seperti biasa (rujuk PANDUAN-DEPLOYMENT.md §3).

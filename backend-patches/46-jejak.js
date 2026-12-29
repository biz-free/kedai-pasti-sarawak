// Kad #114: CADANGAN patch Cloud Functions pasti-sarawak (BELUM dideploy). Salin ke functions/index.js selepas semakan.
// Pelayan SAHAJA yang membaca tempahan; pelanggan sah dengan ID tempahan + 4 digit terakhir telefon.
// Hanya medan minimum dipulangkan (tiada nama/alamat/telefon penuh).
const crypto = require("crypto");
const _last4 = (p) => String(p || "").replace(/\D/g, "").slice(-4);
const _eq = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

function _stage(o) {
  // 1 Dibayar, 2 Dibungkus, 3 Dihantar, 4 Diterima
  if (o.status === "Selesai") return 4;
  if (o.status === "Dihantar") return 3;
  if (o.status === "Diproses") return 2;
  if (o.isVerified || o.paymentStatus === "Disahkan" || o.paymentStatus === "Dibayar") return 1;
  return 0;
}

exports.trackOrder = onCall(async (request) => {
  const d = request.data || {};
  const orderId = String(d.orderId || "").slice(0, 40), last4 = String(d.last4 || "").slice(0, 4);
  if (!orderId || !/^\d{4}$/.test(last4)) throw new HttpsError("invalid-argument", "Data tidak sah");
  // TODO: had kadar (contoh: kiraan cubaan per IP/ID dalam koleksi rateLimits) untuk elak teka 4 digit.
  const snap = await KP_ORDERS_COL.doc(orderId).get();
  const o = snap.exists ? snap.data() : null;
  if (!o || !_eq(_last4(o.phone), last4)) throw new HttpsError("not-found", "Tempahan tidak ditemui");
  const sh = o.shipping || {};
  return { orderId, status: o.status || "Baru", stage: _stage(o), courier: sh.courierName || "",
           awb: sh.awbNumber || sh.shipmentNumber || "", trackingUrl: /^https:\/\//.test(sh.trackingUrl || "") ? sh.trackingUrl : "" };
});

exports.jejakSubscribe = onCall(async (request) => {
  const d = request.data || {};
  const orderId = String(d.orderId || "").slice(0, 40), last4 = String(d.last4 || ""), token = String(d.token || "").slice(0, 400);
  if (!orderId || !/^\d{4}$/.test(last4) || token.length < 20) throw new HttpsError("invalid-argument", "Data tidak sah");
  const ref = KP_ORDERS_COL.doc(orderId), snap = await ref.get();
  const o = snap.exists ? snap.data() : null;
  if (!o || !_eq(_last4(o.phone), last4)) throw new HttpsError("not-found", "Tempahan tidak ditemui");
  await ref.update({ jejakTokens: admin.firestore.FieldValue.arrayUnion(token) });  // maks ~5 token/tempahan
  return { ok: true };
});

// Dalam adminUpdateOrderStatus (selepas status berjaya dikemas kini) panggil:
//   await pushJejak(orderId, newStatus);
async function pushJejak(orderId, status) {
  const snap = await KP_ORDERS_COL.doc(orderId).get();
  const tokens = ((snap.data() || {}).jejakTokens || []).slice(0, 5);
  if (!tokens.length) return;
  const teks = { Diproses: "sedang dibungkus", Dihantar: "telah dihantar", Selesai: "telah diterima", Dibatalkan: "dibatalkan" }[status];
  if (!teks) return;
  await admin.messaging().sendEachForMulticast({
    tokens, notification: { title: "Tempahan " + orderId, body: "Tempahan anda " + teks + "." },
    webpush: { fcmOptions: { link: "https://pastisarawakmart.com/jejak?id=" + encodeURIComponent(orderId) } },
  });
}
// Pautan jejak dalam mesej bot Telegram/WhatsApp sedia ada (dalam submitOrder, selepas orderId dijana):
//   const jejakLink = `https://pastisarawakmart.com/jejak?id=${orderId}&tel=${_last4(orderDoc.phone)}`;
//   -> tambah baris "Jejak: " + jejakLink pada teks notifyTelegram/WhatsApp.

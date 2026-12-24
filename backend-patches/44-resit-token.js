// Kad #44: CADANGAN patch untuk Cloud Functions pasti-sarawak (BELUM dideploy). Salin ke functions/index.js selepas semakan.
// 1) Dalam submitOrder, selepas orderDoc dibina (sebelum KP_ORDERS_COL.doc(orderId).set):
//      const crypto = require("crypto");
//      orderDoc.receiptToken = crypto.randomBytes(16).toString("hex");
//      orderDoc.receiptTokenExp = Date.now() + 24 * 3600 * 1000;
//      orderDoc.receiptTokenUsed = false;
//    Dan dalam pulangan: { ok: true, orderId, receiptLink: `https://pastisarawakmart.com/?resit=${orderId}&t=${orderDoc.receiptToken}` }
//    Hantar pautan sama bersama ringkasan tempahan dalam notifyTelegram/WhatsApp bot sedia ada.
// 2) Fungsi baharu:
exports.attachOrderReceipt = onCall(async (request) => {
  const d = request.data || {};
  const orderId = String(d.orderId || "").slice(0, 40), token = String(d.token || "").slice(0, 64);
  const url = String(d.receiptImageUrl || "");
  if (!orderId || !token || !/^https:\/\/firebasestorage\.googleapis\.com\//.test(url)) throw new HttpsError("invalid-argument", "Data tidak sah");
  const ref = KP_ORDERS_COL.doc(orderId);
  await db.runTransaction(async (t) => {
    const snap = await t.get(ref);
    const o = snap.exists ? snap.data() : null;
    if (!o || !o.receiptToken || o.receiptToken !== token) throw new HttpsError("permission-denied", "Pautan tidak sah");
    if (o.receiptTokenUsed) throw new HttpsError("failed-precondition", "Resit sudah dimuat naik");
    if (Date.now() > (o.receiptTokenExp || 0)) throw new HttpsError("deadline-exceeded", "Pautan telah luput");
    t.update(ref, { receiptImageUrl: url, receiptTokenUsed: true, paymentStatus: "Resit Diterima", receiptAt: admin.firestore.FieldValue.serverTimestamp() });
  });
  return { ok: true };
});

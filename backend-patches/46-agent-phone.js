// Kad #143: CADANGAN patch agentOrderStats (BELUM dideploy). Hantar nombor telefon
// pelanggan supaya senarai Pelanggan Tetap (RFM) ejen boleh dikumpul ikut nombor
// telefon ternormal (normalizePhoneClient), bukan sekadar nama (satu pelanggan yang
// menaip nama berbeza akan kekal sebagai satu baris).
//
// Dalam repo functions (pasti-functions-src/functions/index.js), exports.agentOrderStats,
// pada objek yang ditolak ke `orders` — tambah satu baris `phone`:
//
//   orders.push({
//     orderId: d.orderId, customerName: d.customerName, total: d.total,
//     agentCommission: d.agentCommission, status: d.status,
//     pickupKawasanCode: d.pickupKawasanCode || "", kawasanHandoverStatus: d.kawasanHandoverStatus || null,
//     phone: d.phone || "",                                   // <-- TAMBAH INI
//     createdAt: d.createdAt && d.createdAt.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
//   });
//
// Selepas deploy (firebase deploy --only functions:agentOrderStats), renderAgentRecontact
// dalam index.html akan kumpul ikut normalizePhoneClient(phone) dan pautan WhatsApp
// terus ke nombor pelanggan (wa.me/<phone>). Sebelum itu, ia jatuh kepada nama pelanggan
// (senarai masih berfungsi penuh, cuma kumpulan ikut nama).

// Kad #45: CADANGAN patch submitOrder (BELUM dideploy). Diskaun mesti dikira di pelayan, bukan dipercayai daripada klien.
// Selepas subtotal dikira dalam submitOrder dan sebelum jumlah akhir:
//   let couponDiscount = 0, couponCode = "";
//   if (d.couponCode) {
//     const cref = KP_COUPONS_COL.doc(String(d.couponCode).toUpperCase());
//     await db.runTransaction(async (t) => {
//       const c = (await t.get(cref)).data();
//       if (!c || c.active === false) return;
//       if (c.expires && new Date(c.expires + "T23:59:59+08:00") < new Date()) return;
//       if (c.maxUses && (c.usedCount || 0) >= c.maxUses) return;
//       if (c.minSpend && subtotal < c.minSpend) return;
//       if (c.kawasan && d.pickupKawasanCode !== c.kawasan) return;
//       if (c.agents && !String(c.agents).toUpperCase().split(",").map(x => x.trim()).includes(agentCode || "")) return;
//       if (c.perCustomer) {   // had per pelanggan ikut nombor telefon
//         const used = await KP_ORDERS_COL.where("couponCode", "==", cref.id).where("phone", "==", normalizePhone(d.phone)).count().get();
//         if (used.data().count >= c.perCustomer) return;
//       }
//       couponDiscount = +Math.min(c.type === "fixed" ? c.value : subtotal * c.value / 100, subtotal).toFixed(2);
//       couponCode = cref.id;
//       t.update(cref, { usedCount: (c.usedCount || 0) + 1 });
//     });
//   }
//   total = +(total - couponDiscount).toFixed(2);   // simpan couponCode & couponDiscount pada orderDoc
// Selepas itu tetapkan meta/siteContent couponsEnabled = true. Peraturan Firestore: coupons baca 'get' sahaja untuk awam, tulis admin.

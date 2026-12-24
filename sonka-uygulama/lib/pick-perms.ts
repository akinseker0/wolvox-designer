// Seçim pencerelerini (Cari bul, Ürün bul) açabilenler: belge sayfalarından birini açabilen herkes.
export const PICK_PERMS = {
  customer: [
    "customers.view", "workorders.create", "sales.pos", "rentals.manage", "tasks.own", "tasks.all", "ceksenet.manage",
    "stock.viewAll", "stock.manage", "purchase.manage", "projects.manage", "quotes.manage", "waybills.manage", "sms.send",
    "maintenance.manage", "orders.manage", "invoice.draft", "invoice.issue",
  ],
  product: [
    "sales.pos", "invoice.draft", "invoice.issue", "purchase.manage", "quotes.manage", "orders.manage", "waybills.manage",
    "rentals.manage", "projects.manage", "workorders.create", "workorders.edit", "workorders.own", "workorders.items", "stock.viewAll", "stock.manage", "stock.ownVan", "catalog.manage",
  ],
};

# 23. Arayüz kodundan doğrulanan bulgular

Bu dosya, sitenin tarayıcıya gönderdiği JavaScript dosyaları ve sunucunun ürettiği sayfa HTML'i okunarak çıkarıldı (yalnızca okuma; kayıt, gönderme, silme yapılmadı). Buradaki her ad **koddan birebir** alındı. `schema.prisma` içinde `[KOD]` işaretli alanlar buna dayanır; işaretsiz olanlar ekranlardan çıkarılmış tahmindir.

## Teknik yapı

- Next.js (App Router), Turbopack ile derlenmiş. Kaynak haritası (source map) yayında değil, kod sıkıştırılmış (minified). Bu yüzden ham dosyalar kopyalanmadı; içlerindeki anlamlı bilgiler (işlem adları, alan adları, değer listeleri) aşağıya ayıklandı.
- Veri değişiklikleri REST yerine **Server Actions** ile yapılır: her form/buton bir sunucu işlemini çağırır. Kopyada da aynı desen kullanılmalı (`'use server'` fonksiyonları, `revalidatePath`).
- Kayıt kimlikleri cuid biçiminde (Prisma `@default(cuid())`).
- Az sayıda klasik API yolu var (Server Action'a uymayan işler):
  - `/api/santral/canli` — santral canlı çağrı/olay akışı (gelen çağrı açılır penceresi için)
  - `/api/konum` — teknisyen konumunu gönderme
  - `/api/saha/isler` — saha (PWA) için teknisyenin iş listesi
  - `/api/saha/kapat` — sahadan işi kapatma
  - `/api/santral/kayit/<id>` — çağrı ses kaydını getirme
- Servis çalışanı (`/sw.js`) ve anlık bildirim ayrıntısı: 22-teknik-altyapi.md.

## Sunucu işlemleri (154 adet)

Arayüz kodunda çağrılan sunucu işlemlerinin tam listesi. Kopyada aynı adlarla yazılırsa ekran–işlem eşlemesi bire bir tutar.

```
addCallNote addCustomerDevice addCustomerNote addMaintenanceNote addManualReminder addProjectLine
addTaskNote addWorkOrderItem adjustStockBalance askAssistant assignWorkOrder bulkAssignWorkOrders
bulkStockMove cancelPaymentLink cancelReminder changeUserPassword clickToCall closeNegativeStock
closeStockLoan collectReceivable collectRentalPayment completeWorkOrder convertReminder copyRecurringEntries
createBulkWorkOrders createCustomer createCustomerFromCall createCustomerImport createCustomerInline createPaymentLink
createRental createStoreSale createTask createUnit customerBilling customerRecentSummary
customerSummary customerSummaryById deleteBankAccount deleteBranch deleteBrand deleteCategory
deleteCommission deleteCustomer deleteCustomerDevice deleteCustomerNote deleteFinanceEntry deleteLeadList
deletePartner deletePosDevice deleteProduct deleteRental deleteRentalPayment deleteRole
deleteService deleteStockBalance deleteStockMovement deleteTask deleteUnit deleteUser
deleteWarehouse deleteWorkOrder endRental exchangeRates extendRental findSimilarCustomers
generateDeviceSerial getPushPublicKey impersonateUser importLeads issueEInvoice logout
lookupBuyer lookupNumberOwners mailStatus mapsBrowserKey markPartnerCollected markPaymentLinkShared
markWorkDone postponeTask previewBulkWorkOrders previewCustomerImport previewStockExcel productStockMove
quickCreateCategory quickSearch quickStockIn quoteCustomer rateAnswer receivableDetail
redistributeLeads refreshUsdRateNow removeCustomerAddress removePushSubscription removeWorkOrderFees removeWorkOrderItem
reopenRental reopenTask requestPortalCode rescheduleReminder rescheduleWorkOrder resetNavLayout
resetUserTotp returnWorkOrderToCenter reverseCommissionPayment saveAddressPin saveEInvoiceDraft saveFinanceEntry
saveLoginSecurity saveNavLayout savePushSubscription saveQuote saveRolePermissions saveStockExcel
saveSurveyResult saveWorkOrderLocation searchCustomers sendMaintenanceSms sendPaymentLinkSms sendQuoteMail
sendServiceFormMail sendSingleSms sendTestPush setFinanceEntryPaid setInvoiceRequired setPaymentPromise
setProjectLinePaid setSaleInvoiceRequired setUiSkin setWorkOrderLayout setWorkOrderStatus stockIn
stockTransfer stopImpersonating taxOfficeList toggleUserActive updateBankAccount updateBrand
updateCategory updateCommission updateCustomer updateCustomerAddress updateCustomerNote updatePartner
updatePosDevice updateRental updateRole updateService updateUnit updateUser
updateWarehouse updateWorkOrderFees updateWorkOrderItem verifyPortalCode
```

### Ekran gruplarına göre işlemler ve gönderdikleri alanlar

Her satır: `ekran/bileşen: işlemler | formun gönderdiği alan adları`.

```
caller: lookupNumberOwners,createCustomerFromCall,clickToCall | callId,name,phone,notes
topbar: addCallNote,quickSearch,setUiSkin ; push: getPushPublicKey,removePushSubscription,savePushSubscription,sendTestPush,logout,stopImpersonating
wo-assign: saveWorkOrderLocation,assignWorkOrder | technicianId,id
maint: rescheduleReminder,sendMaintenanceSms,sendSingleSms,searchCustomers | query,expected,confirm,reminderId,customerId,phone
receivables: collectReceivable,createPaymentLink,markPaymentLinkShared,sendPaymentLinkSms,assignWorkOrder,setInvoiceRequired | id,amount,paymentMethod,posDeviceId,bankId,note,technicianId
admin-lists: receivableDetail,setPaymentPromise,customerRecentSummary,customerSummaryById,impersonateUser,deleteCustomer,deleteWorkOrder,rescheduleWorkOrder,deleteBranch,deletePartner,deleteRole,deleteUser,changeUserPassword,toggleUserActive,updatePartner,updateRole,updateUser | id,name,city,phone,email,notes,autoStockTransfer,code,description,roleId,partnerId,branchId,password,passwordConfirm
customer-form: createCustomer,createCustomerInline,updateCustomer,findSimilarCustomers(,createStoreSale) | id,name,partnerId,phone,phone2,email,isCompany,companyTitle,taxNumber,taxOffice,nationalId,notes
customer-import: createCustomerImport,previewCustomerImport ; leads: deleteLeadList,redistributeLeads | listId,fromId,agentId ; importLeads | file,name,agentId
bulk-wo: bulkAssignWorkOrders ; createBulkWorkOrders,previewBulkWorkOrders ; wo-new-address: customerSummary | addressId,targetAddressId,customerId,customerDeviceId
reminder-add: addManualReminder | customerId,dueDate,addressId,note
tasks: createTask,addTaskNote,deleteTask,postponeTask,reopenTask | customerId,title,assignedToId,note
quote: quoteCustomer,saveQuote
rental: collectRentalPayment,deleteRental,deleteRentalPayment,endRental,extendRental,reopenRental | months,dropFuture,note,amount,paidAt,paymentMethod,posDeviceId,bankId ; createRental,updateRental | startDate,months,paymentDay,monthlyAmount,deposit,maintenanceMonths,notes
project: addProjectLine,setProjectLinePaid | projectId,kind,productId,warehouseId,unitPrice,title,supplier,date,note,paid,source,quantity
product: quickCreateCategory,deleteStockMovement,productStockMove,deleteProduct | barcode,categoryId,purchaseCurrency,purchasePrice,purchasePriceUsd,quantity,productId,kind,fromWarehouseId,toWarehouseId,partnerId,note
catalog: deleteBrand,deleteCategory,deleteService,updateBrand,updateCategory,updateService | id,name,defaultPrice,maintenanceMonths,vatRate,needsTargetAddress
fx: refreshUsdRateNow ; units: createUnit,deleteUnit,updateUnit | decimals,name,id,isActive
stock: adjustStockBalance,deleteStockBalance ; deleteWarehouse,updateWarehouse ; stockIn,stockTransfer | quantity,productId,kind,fromWarehouseId,toWarehouseId,partnerId,note,warehouseId ; bulkStockMove,previewStockExcel,saveStockExcel ; closeNegativeStock,closeStockLoan,quickStockIn | id,warehouseId,note,mode,sourceWarehouseId,quantity
invoice: setSaleInvoiceRequired,setInvoiceRequired ; customerBilling,exchangeRates,issueEInvoice,lookupBuyer,saveEInvoiceDraft,taxOfficeList
paylink: cancelPaymentLink
ledger: copyRecurringEntries,deleteFinanceEntry,saveFinanceEntry,setFinanceEntryPaid | id,kind,category,amount,title,period,dueDate,note,paid,source,recurring
earnings: deleteCommission,reverseCommissionPayment,updateCommission | id,reason,amount,userId,source
maint-detail: addMaintenanceNote,cancelReminder,convertReminder,saveSurveyResult
settings-general: resetUserTotp,saveLoginSecurity,deleteBankAccount,deletePosDevice,updateBankAccount,updatePosDevice | companyPhones,companyEmails,id,name,branch,accountHolder,currency,accountNo,iban,showOnDocs,isDefault,notes,bankId,terminalNo
menu: resetNavLayout,saveNavLayout ; ai: askAssistant,rateAnswer ; portal: requestPortalCode,verifyPortalCode | code,phone
wo-detail: collectReceivable,addCustomerNote,deleteCustomerNote,updateCustomerNote,saveWorkOrderLocation,markWorkDone,markPartnerCollected,createPaymentLink,markPaymentLinkShared,sendPaymentLinkSms,mailStatus,sendQuoteMail,sendServiceFormMail,completeWorkOrder,updateWorkOrderFees,removeWorkOrderFees,addWorkOrderItem,removeWorkOrderItem,updateWorkOrderItem,setWorkOrderLayout,returnWorkOrderToCenter,setWorkOrderStatus,assignWorkOrder | id,technicianId,amount,paymentMethod,posDeviceId,bankId,note,gpsLat,gpsLng,gpsAccuracy,collectedAmount,remainderMethod,closeNote,quantity,to,saveToCustomer,feeServiceId,feeAmount,feeName,companyShare,sellerId,sellerFee,workOrderId,kind,catalogId,unitPrice,status,statusNote,scheduledAt
wo-items: addWorkOrderItem,removeWorkOrderItem,updateWorkOrderItem | quantity,addressId,targetAddressId,customerId,customerDeviceId,workOrderId,kind,catalogId,unitPrice,id
customer-card: addCustomerDevice,deleteCustomerDevice,generateDeviceSerial,removeCustomerAddress,updateCustomerAddress,addCustomerNote,deleteCustomerNote,updateCustomerNote,saveAddressPin | customerId,serialNo,id,label
roles: saveRolePermissions
```

## Formların alan adları (sunucu tarafında çizilen sayfalar)

`*` zorunlu alan, `{...}` seçenek listesi, `:hidden` gizli alan. Şifre/anahtar alanlarının yalnızca **adları** var, değerleri alınmadı.

```
/musteriler/yeni: name*,partnerId*,phone,phone2,email,isCompany:checkbox,city{81},district,neighborhood,avenue,street,apartmentName,buildingNo,floor,apartmentNo,addressNote,taxNumber,taxOffice,nationalId,deviceName,notes
/is-emirleri/yeni: customerId:hidden,serviceId*,technicianId,sellerId,scheduledAt:date*,description
/is-emirleri/tum filters: tarih-turu:radio, technicianId
/periyodik-bakim filters: durum{GECMIS|AY|SONRA|CONVERTED|CANCELLED|TUMU},bas,bit,ilce,sonuc{NOTYOK|ULASILAMADI|DUSUNECEK|ISTEMIYOR|ALACAK},arama{VAR|YOK},q
/gorevler filters: kim,q,bas,bit,kaynak,sonuc{GORUSULDU|ULASILAMADI|MESGUL|DUSUNECEK|OLUMLU|OLUMSUZ}
/kiralama/yeni: startDate*,months*,paymentDay*,monthlyAmount*,deposit,maintenanceMonths,notes
/projeler/yeni: customerId:hidden,name*,startDate*,endDate,description
/urunler filters: q,grup{5}
/urunler/doviz-kuru: rate*,note
/stok/depolar: name*
/stok/hareketler: productId*,warehouseId*,partnerId,quantity*,note,fromWarehouseId*,toWarehouseId* ; filters q,depo,tur{IN|OUT|TRANSFER},bas,bit
/finans/kasalar: donem:hidden,bas*,bit* (dönem kapat) ; transfer: fromCashId*,toCashId*,amount
/finans/hakedisler: month:hidden,userId
/santral/ayarlar: provider,baseUrl,token:password,callerId,enabled ; days:hidden (sync)
/santral/sms/otomatik: groupCount:hidden; per event {WORK_ORDER_CREATED,TECHNICIAN_ASSIGNED,WORK_POSTPONED,WORK_DONE,PAYMENT_RECEIVED,WORK_CANCELLED}.{enabled,groups,body}; maintenance: enabled,offsets:checkbox,hour{8..20},body*; missed call: startHour{0..23},endHour{1..24},saturdayOff,sundayOff,body?,offBody*; satisfaction? ; portal test: phones:textarea
/santral/sms/ayarlar: provider:radio
/santral/sms/sablonlar: id,title*,body*
/ayarlar/genel: companyName,companyPhones:hidden(JSON),companyEmails:hidden(JSON),companyCity,companyDistrict,companyNeighborhood,companyAvenue,companyStreet,companyApartmentName,companyBuildingNo,companyFloor,companyApartmentNo,companyAddressNote,companyWebsite,companyTaxOffice,companyTaxNumber,quoteValidDays,quoteTerms ; login security: sms:<userId>, totp:<userId> checkboxes
/ayarlar/subeler/yeni: name*,managerId,phone,phone2,email,city,district,neighborhood,avenue,street,apartmentName,buildingNo,floor,apartmentNo,addressNote,notes
/ayarlar/kullanicilar/yeni: name*,email*,phone,roleId*,password*,passwordConfirm*,partnerId,branchId
/ayarlar/roller/yeni: name*,code,copyFrom,description
/ayarlar/odeme/banka/yeni: name*,branch,accountHolder,currency{TRY|USD|EUR|GBP},accountNo,iban,showOnDocs,isDefault,notes
/ayarlar/odeme/pos/yeni: name*,bankId*,terminalNo,notes
/ayarlar/entegrasyonlar/odeal-tahsilat: env,bankId,clientId,clientSecret,linkDays,enabled
/ayarlar/entegrasyonlar/paytr: merchantId,bankId,merchantKey,merchantSalt,testMode,enabled
/ayarlar/entegrasyonlar/iyzico: apiKey,secretKey,bankId,sandbox,enabled
/ayarlar/entegrasyonlar/turkcell: environment,testKey,liveKey,creditsLoaded,creditWarn,enabled
/ayarlar/entegrasyonlar/google-haritalar: browserKey,serverKey,enabled
/ayarlar/entegrasyonlar/yapay-zeka: apiKey,model,dailyLimit,monthlyBudgetUsd,enabled
/ayarlar/entegrasyonlar/eposta: host,port,security,user,password,fromName,fromEmail,enabled ; test: to
/ayarlar/partnerler/yeni: name*,city,phone,email,notes
/ayarlar/islem-gecmisi filters: kim,islem,tur{20},bas,bit,q
/musteriler/potansiyel filters: q,liste,kisi
/is-emirleri/<id>: id,required (fatura gerekli)
/is-emirleri/<id>/duzenle: id,reason*,customerId,addressId:radio,customerDeviceId,serviceId,technicianId,sellerId,scheduledAt*,description,notes
```

## Değer listeleri (enum) ve ekrandaki etiketleri

| Konu | Değerler (etiket) |
|---|---|
| Role.code | SUPERADMIN SALES TECHNICIAN PARTNER |
| Cashbox owner | CENTER Merkez / TECHNICIAN Teknisyen / PARTNER Partner |
| Earning | PENDING Bekliyor / PAID Ödendi |
| Item result? | DONE Yapıldı / NOT_DONE Yapılmadı / CANCELLED İptal |
| WorkOrderStatus | CENTER Merkez / ASSIGNED Atanan / DONE Yapıldı / COMPLETED Tamamlanan / CANCELLED İptal / POSTPONED Ertelenen |
| Invoice flag | NONE Yok / PENDING Kesilecek / SENT Cihazda / ISSUED Kesildi |
| Task result | GORUSULDU / ULASILAMADI / MESGUL / DUSUNECEK / OLUMLU / OLUMSUZ |
| Photo | INSTALL Kurulum / MOUNT Montaj / FILTER Filtre değişimi / OTHER Diğer |
| Call topic | ARIZA / RANDEVU / FIYAT / SIKAYET / ODEME / DIGER |
| Payment (remainder buttons) | TRANSFER Havale / CARD Kredi kartı / OPEN Açık hesap (+ CASH) |
| ProjectItem.kind | PRODUCT_SALE / PRODUCT_USE / LABOR / EXPENSE / SUBCONTRACT |
| StockMovement | IN / OUT / TRANSFER (+ ADJUST "Nereden geldiği bilinmiyor (sıfırla)", LOAN ödünç) |
| Units (UBL) | C62 Adet, HUR Saat, DAY Gün, MON Ay, MTR Metre, MTK m², KGM Kilogram, GRM Gram, LTR Litre, SET Set, PA Paket, BX Kutu (+ geniş UBL listesi) |
| Maintenance call | ALACAK Randevu verildi / DUSUNECEK Tekrar ara / ULASILAMADI / ISTEMIYOR ; filter NOTYOK |
| Satisfaction | MEMNUN / SORUN / ULASILAMADI / ISTEMIYOR |
| Quote | SENT Gönderildi / ACCEPTED Kabul edildi / REJECTED (+DRAFT) |
| Rental | ACTIVE / ENDED |
| Customer group (auto SMS) | COMPANY / PARTNER:<id> ; retail customer id PERAKENDE |
| Currencies list | TRY USD EUR GBP CHF ... (TCMB) |

## İş kuralları (koddan çıkan)

- İş emri durumu `CENTER → ASSIGNED → DONE → COMPLETED`; yan yollar `POSTPONED`, `CANCELLED`. `returnWorkOrderToCenter` işi merkeze geri alır, `markWorkDone` teknisyenin bitirmesi, `completeWorkOrder` (closeNote, collectedAmount, remainderMethod) merkezin kapatıp hakedişi oluşturmasıdır.
- Kapanışta tahsil edilmeyen kalan tutar `remainderMethod` ile TRANSFER / CARD / OPEN (açık hesap) olarak işaretlenir; OPEN olan tutar Alacaklar ekranına düşer (`collectReceivable`, `setPaymentPromise`).
- Teknisyen işi bitirirken konum (`gpsLat`, `gpsLng`, `gpsAccuracy`) gönderilir (`saveWorkOrderLocation`).
- İş emri düzenlemede `reason` zorunludur: değişiklik nedeni işlem geçmişine yazılır.
- İş başına ücret/pay `updateWorkOrderFees`: hizmet (feeServiceId), tutar, ad, partner firma payı (companyShare), satıcı ve satıcı primi (sellerId, sellerFee). `removeWorkOrderFees` kaldırır.
- İş kalemleri `kind` (PRODUCT/SERVICE) + `catalogId` ile tek tabloda tutulur.
- Hizmette `needsTargetAddress` işaretliyse iş emri ikinci bir adres (`targetAddressId`, nakil/devir) ister.
- Fatura bayrağı: `setInvoiceRequired` ile Kesilecek (PENDING); Ödeal cihazına gidince SENT (Cihazda); e-fatura kesilince ISSUED. E-fatura: `lookupBuyer`, `taxOfficeList`, `saveEInvoiceDraft`, `issueEInvoice`.
- Ödeme bağlantısı: `createPaymentLink`, `sendPaymentLinkSms`, `markPaymentLinkShared`, `cancelPaymentLink` (Ödeal/PayTR/iyzico ayarlarındaki `bankId` paranın düşeceği banka hesabıdır).
- Partnerden tahsil `markPartnerCollected`; partnerde `autoStockTransfer` açıksa partnere ait iş kalemleri stoğu otomatik aktarır.
- Stok: giriş/çıkış/transfer + `ADJUST` (sıfırla, kaynak bilinmiyor) + `LOAN` (eksi stoğu ödünç sayıp kapatma: `closeNegativeStock`, `closeStockLoan`). Excel ile toplu stok: `previewStockExcel` → `saveStockExcel`.
- Toplu işlerde önce önizleme sonra kayıt deseni: `previewCustomerImport`→`createCustomerImport`, `previewBulkWorkOrders`→`createBulkWorkOrders`.
- Yeni müşteri kaydında `findSimilarCustomers` ile benzer kayıt uyarısı verilir. Perakende (kayıtsız) müşteri sabit kimlik `PERAKENDE` ile tutulur.
- Kiralama: `months`, `paymentDay`, `monthlyAmount`, `deposit`, `maintenanceMonths`; uzatma (`extendRental`), sona erdirme (`endRental`, `dropFuture` ile gelecek taksitleri sil), yeniden açma.
- Finans (gelir/gider) kayıtları `kind, category, amount, title, period, dueDate, note, paid, source, recurring`; tekrarlayanlar `copyRecurringEntries` ile sonraki döneme kopyalanır.
- Hakediş işlemlerinin kod adı Commission (`updateCommission`, `deleteCommission`, `reverseCommissionPayment`: id, reason, amount, userId, source); işlem geçmişinde varlık adı Earning olarak görünür.
- Potansiyel müşteri listeleri: `importLeads` (dosya, liste adı, temsilci), `redistributeLeads` (bir kişiden diğerine dağıt).
- Müşteri portalı telefona kod ile girer: `requestPortalCode`, `verifyPortalCode`.
- Yönetici başka kullanıcı gibi girebilir: `impersonateUser`, `stopImpersonating`. Giriş güvenliği kullanıcı başına SMS ve TOTP seçenekleri (`saveLoginSecurity`, `resetUserTotp`).
- Menü düzeni kullanıcıya özel saklanır (`saveNavLayout`, `resetNavLayout`), arayüz teması `setUiSkin`.
- Yapay zekâ asistanı `askAssistant`, cevap puanlama `rateAnswer`; günlük limit ve aylık bütçe ayarı var.
- Santral: gelen çağrıda numara sahibi aranır (`lookupNumberOwners`), çağrıdan müşteri açılır (`createCustomerFromCall`), tıkla-ara `clickToCall`.

## Kopyada dikkat

- İl/ilçe listesi istemci kodunda gömülü (81 il ve ilçeleri). Kopyada aynı statik liste kullanılabilir.
- Birimler e-Fatura UBL birim kodlarıyla tutulur; e-faturaya doğrudan geçer.
- Entegrasyon ayarlarının yalnızca alan adları belgelendi; anahtar, şifre ve gizli değerler repoya alınmadı.

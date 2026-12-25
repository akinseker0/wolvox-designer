// Genel ayarlar anahtarları (Setting tablosu, 16-ayarlar.md)
export const CO_ADDR: Record<string, string> = {
  city: "companyCity", district: "companyDistrict", neighborhood: "companyNeighborhood", avenue: "companyAvenue", street: "companyStreet",
  apartmentName: "companyApartmentName", buildingNo: "companyBuildingNo", floor: "companyFloor", apartmentNo: "companyApartmentNo", addressNote: "companyAddressNote",
};
export const CO_KEYS = ["googleReviewUrl", "companyName", "companyPhones", "companyEmails", "companyWebsite", "companyTaxOffice", "companyTaxNumber", "companyMersisNo", "companyTradeRegistryNo", "quoteValidDays", "quoteTerms", "quotePaymentTerms", "quoteDeliveryTerms", "quoteWarrantyTerms", "footerSupportUrl", "footerDeveloperName", "footerDeveloperUrl", "woMaxPhotos", ...Object.values(CO_ADDR)];

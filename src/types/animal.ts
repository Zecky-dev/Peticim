/** Hayvan kategorisi (tür) ve alt kategorileri (cins). Yönetim panelinden yönetilir (Firestore: AnimalCategories). */
export interface AnimalCategory {
  /** Doküman kimliği (varsayılan listede ad). */
  id: string;
  /** İlanlarda `animalType` olarak saklanan ad. */
  name: string;
  /** Filtredeki etiket (ör. "Tüm Köpekler"). */
  plural: string;
  order: number;
  active: boolean;
  showInFilter: boolean;
  /** Cinsler (alt kategoriler). */
  breeds: string[];
  /** İsteğe bağlı görsel adresi; boşsa uygulamadaki varsayılan görsel kullanılır. */
  imageUrl: string;
}

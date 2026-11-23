/** Seçim kutularında (Picker) gösterilen öğe. */
export interface PickerItem {
  label: string;
  value: string;
}

/** Firestore listeleme süzgeci. */
export interface Filter {
  field: string;
  operator: '<' | '<=' | '==' | '!=' | '>' | '>=' | 'array-contains' | 'in';
  value: string | number | boolean | string[];
}

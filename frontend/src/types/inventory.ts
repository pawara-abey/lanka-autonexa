export interface SparePartItem {
  id: number;
  partCode: string;
  name: string;
  category: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  lowStock: boolean;
  supplierName?: string | null;
  updatedAt: string;
}

export interface CreateSparePartPayload {
  partCode: string;
  name: string;
  category: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  supplierName?: string;
}

export interface RestockPartPayload {
  partId: number;
  quantityAdded: number;
  referenceCode?: string;
  notes?: string;
}

export interface IssuePartToJobPayload {
  jobCardId: number;
  partId: number;
  quantityUsed: number;
}

export interface JobPartUsageItem {
  id: number;
  jobCardId: number;
  jobNumber: string;
  licensePlate: string;
  partId: number;
  partCode: string;
  partName: string;
  quantityUsed: number;
  unitPrice: number;
  lineTotal: number;
  usedByEmail: string;
  usedAt: string;
}
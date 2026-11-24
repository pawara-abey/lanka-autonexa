export type FuelCode =
  | 'PETROL_92'
  | 'PETROL_95'
  | 'AUTO_DIESEL'
  | 'SUPER_DIESEL'
  | 'KEROSENE';

export type PumpStatus = 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE' | 'OFFLINE';

export type FuelPaymentMethod = 'CASH' | 'CARD' | 'ONLINE';

export interface FuelTypeItem {
  id: number;
  code: FuelCode;
  name: string;
  unitPrice: number;
  stockLitres: number;
  tankCapacityLitres: number;
  lowStockThresholdLitres: number;
  lowStock: boolean;
  updatedAt: string;
}

export interface PumpItem {
  id: number;
  pumpCode: string;
  pumpName: string;
  fuelTypeId: number;
  fuelCode: FuelCode;
  fuelName: string;
  status: PumpStatus;
  active: boolean;
}

export interface CreatePumpPayload {
  pumpCode: string;
  pumpName: string;
  fuelCode: FuelCode;
}

export interface UpdatePumpPayload {
  pumpName: string;
  fuelCode: FuelCode;
  status: PumpStatus;
  active: boolean;
}

export interface CreateRefillPayload {
  fuelCode: FuelCode;
  litresAdded: number;
  supplierName?: string;
  deliveryReference?: string;
}

export interface RefillItem {
  id: number;
  fuelCode: FuelCode;
  fuelName: string;
  litresAdded: number;
  supplierName?: string;
  deliveryReference?: string;
  recordedByEmail: string;
  refilledAt: string;
}

export interface CreateFuelSalePayload {
  pumpId: number;
  litres: number;
  paymentMethod: FuelPaymentMethod;
}

export interface FuelSaleItem {
  id: number;
  receiptNumber: string;
  pumpId: number;
  pumpCode: string;
  fuelCode: FuelCode;
  fuelName: string;
  attendantEmail: string;
  litres: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: FuelPaymentMethod;
  soldAt: string;
}

export interface FuelSummary {
  totalLitresSold: number;
  totalRevenue: number;
  totalTransactions: number;
  lowStockFuelCount: number;
  fuelTypes: FuelTypeItem[];
}
import { apiRequest } from './apiClient';
import type { CreateFuelSalePayload, CreatePumpPayload, CreateRefillPayload, FuelCode, FuelSaleItem, FuelSummary, FuelTypeItem, PumpItem, RefillItem, UpdatePumpPayload } from '../types/fuel';

export const fuelService = {
  getSummary(): Promise<FuelSummary> { return apiRequest<FuelSummary>('/fuel/summary'); },
  getFuelTypes(): Promise<FuelTypeItem[]> { return apiRequest<FuelTypeItem[]>('/fuel/types'); },
  updatePrice(code: FuelCode, unitPrice: number): Promise<FuelTypeItem> { return apiRequest<FuelTypeItem>('/fuel/types/' + code + '/price', { method: 'PATCH', body: JSON.stringify({ unitPrice }) }); },
  getPumps(): Promise<PumpItem[]> { return apiRequest<PumpItem[]>('/fuel/pumps'); },
  createPump(payload: CreatePumpPayload): Promise<PumpItem> { return apiRequest<PumpItem>('/fuel/pumps', { method: 'POST', body: JSON.stringify(payload) }); },
  updatePump(id: number, payload: UpdatePumpPayload): Promise<PumpItem> { return apiRequest<PumpItem>('/fuel/pumps/' + id, { method: 'PUT', body: JSON.stringify(payload) }); },
  deletePump(id: number): Promise<void> { return apiRequest<void>('/fuel/pumps/' + id, { method: 'DELETE' }); },
  recordSale(payload: CreateFuelSalePayload): Promise<FuelSaleItem> { return apiRequest<FuelSaleItem>('/fuel/sales', { method: 'POST', body: JSON.stringify(payload) }); },
  getSales(): Promise<FuelSaleItem[]> { return apiRequest<FuelSaleItem[]>('/fuel/sales'); },
  recordRefill(payload: CreateRefillPayload): Promise<RefillItem> { return apiRequest<RefillItem>('/fuel/refills', { method: 'POST', body: JSON.stringify(payload) }); },
  getRefills(): Promise<RefillItem[]> { return apiRequest<RefillItem[]>('/fuel/refills'); },
};

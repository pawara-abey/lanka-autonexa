import { apiRequest } from './apiClient';
import type { CreateSparePartPayload, IssuePartToJobPayload, JobPartUsageItem, RestockPartPayload, SparePartItem } from '../types/inventory';

export const inventoryService = {
  getParts(): Promise<SparePartItem[]> { return apiRequest<SparePartItem[]>('/inventory/parts'); },
  createPart(payload: CreateSparePartPayload): Promise<SparePartItem> { return apiRequest<SparePartItem>('/inventory/parts', { method: 'POST', body: JSON.stringify(payload) }); },
  restockPart(payload: RestockPartPayload): Promise<SparePartItem> { return apiRequest<SparePartItem>('/inventory/restock', { method: 'POST', body: JSON.stringify(payload) }); },
  issuePartToJob(payload: IssuePartToJobPayload): Promise<JobPartUsageItem> { return apiRequest<JobPartUsageItem>('/inventory/issue', { method: 'POST', body: JSON.stringify(payload) }); },
  getUsages(jobCardId?: number): Promise<JobPartUsageItem[]> {
    const q = jobCardId ? '?jobCardId=' + jobCardId : '';
    return apiRequest<JobPartUsageItem[]>('/inventory/usages' + q);
  },
};

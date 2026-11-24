import { apiRequest } from './apiClient';
import type { BookingItem, CreateBookingPayload, CreateVehiclePayload, JobCardItem, ServicePackageItem, UpdateJobCardPayload, VehicleItem } from '../types/serviceJob';

export const serviceJobService = {
  getPackages(): Promise<ServicePackageItem[]> { return apiRequest<ServicePackageItem[]>('/service/packages'); },
  registerVehicle(payload: CreateVehiclePayload): Promise<VehicleItem> { return apiRequest<VehicleItem>('/service/vehicles', { method: 'POST', body: JSON.stringify(payload) }); },
  getVehicles(): Promise<VehicleItem[]> { return apiRequest<VehicleItem[]>('/service/vehicles'); },
  createBooking(payload: CreateBookingPayload): Promise<BookingItem> { return apiRequest<BookingItem>('/service/bookings', { method: 'POST', body: JSON.stringify(payload) }); },
  getBookings(): Promise<BookingItem[]> { return apiRequest<BookingItem[]>('/service/bookings'); },
  cancelBooking(id: number): Promise<BookingItem> { return apiRequest<BookingItem>('/service/bookings/' + id + '/cancel', { method: 'PATCH' }); },
  getJobCards(): Promise<JobCardItem[]> { return apiRequest<JobCardItem[]>('/service/jobs'); },
  updateJobCard(id: number, payload: UpdateJobCardPayload): Promise<JobCardItem> { return apiRequest<JobCardItem>('/service/jobs/' + id, { method: 'PATCH', body: JSON.stringify(payload) }); },
};

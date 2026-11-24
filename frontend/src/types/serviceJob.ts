export type BookingStatus = 'BOOKED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type JobCardStatus = 'PENDING' | 'IN_BAY' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface VehicleItem {
  id: number;
  ownerEmail: string;
  licensePlate: string;
  make: string;
  model: string;
  manufactureYear: number;
  fuelTypeHint?: string | null;
  createdAt: string;
}

export interface CreateVehiclePayload {
  licensePlate: string;
  make: string;
  model: string;
  manufactureYear: number;
  fuelTypeHint?: string;
}

export interface ServicePackageItem {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  basePrice: number;
  estimatedMinutes: number;
}

export interface BookingItem {
  id: number;
  bookingCode: string;
  customerEmail: string;
  vehicleId: number;
  licensePlate: string;
  vehicleSummary: string;
  packageCode: string;
  packageName: string;
  packageBasePrice: number;
  preferredDate: string;
  timeSlot: string;
  customerNotes?: string | null;
  status: BookingStatus;
  createdAt: string;
}

export interface CreateBookingPayload {
  vehicleId: number;
  packageCode: string;
  preferredDate: string;
  timeSlot: string;
  customerNotes?: string;
}

export interface JobCardItem {
  id: number;
  jobNumber: string;
  bookingId: number;
  bookingCode: string;
  customerEmail: string;
  licensePlate: string;
  vehicleSummary: string;
  serviceName: string;
  bayNumber?: string | null;
  technicianEmail?: string | null;
  status: JobCardStatus;
  diagnosticNotes?: string | null;
  labourCost: number;
  partsCost: number;
  totalCost: number;
  startedAt?: string | null;
  completedAt?: string | null;
  updatedAt: string;
}

export interface UpdateJobCardPayload {
  bayNumber?: string;
  technicianEmail?: string;
  status?: JobCardStatus;
  diagnosticNotes?: string;
  labourCost?: number;
  partsCost?: number;
}
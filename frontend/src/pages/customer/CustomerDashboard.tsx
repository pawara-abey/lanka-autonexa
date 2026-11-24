import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  Car,
  CheckCircle2,
  Plus,
  RefreshCw,
  Wrench,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { serviceJobService } from '../../services/serviceJobService';
import type { ApiError } from '../../types/auth';
import type {
  BookingItem,
  JobCardItem,
  ServicePackageItem,
  VehicleItem,
} from '../../types/serviceJob';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();

  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [packages, setPackages] = useState<ServicePackageItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [jobs, setJobs] = useState<JobCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [licensePlate, setLicensePlate] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [manufactureYear, setManufactureYear] = useState('2020');
  const [fuelTypeHint, setFuelTypeHint] = useState('PETROL_92');

  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedPackageCode, setSelectedPackageCode] = useState('FULL_SVC');
  const [preferredDate, setPreferredDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('09:00 AM - 11:00 AM');
  const [customerNotes, setCustomerNotes] = useState('');

  const loadData = useCallback(async () => {
    setErrorMsg(null);
    try {
      const [vehList, pkgList, bkgList, jobList] = await Promise.all([
        serviceJobService.getVehicles(),
        serviceJobService.getPackages(),
        serviceJobService.getBookings(),
        serviceJobService.getJobCards(),
      ]);
      setVehicles(vehList);
      setPackages(pkgList);
      setBookings(bkgList);
      setJobs(jobList);

      if (vehList.length > 0 && !selectedVehicleId) {
        setSelectedVehicleId(String(vehList[0].id));
      }
      if (pkgList.length > 0 && !selectedPackageCode) {
        setSelectedPackageCode(pkgList[0].code);
      }
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to load customer service portal data.');
    } finally {
      setLoading(false);
    }
  }, [selectedPackageCode, selectedVehicleId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedPackage = useMemo(
    () => packages.find((p) => p.code === selectedPackageCode) ?? null,
    [packages, selectedPackageCode]
  );

  const handleRegisterVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const yr = parseInt(manufactureYear, 10);
    if (!licensePlate.trim() || !make.trim() || !model.trim() || Number.isNaN(yr)) {
      setErrorMsg('Please complete all required vehicle fields.');
      return;
    }
    setBusy(true);
    try {
      const created = await serviceJobService.registerVehicle({
        licensePlate: licensePlate.trim().toUpperCase(),
        make: make.trim(),
        model: model.trim(),
        manufactureYear: yr,
        fuelTypeHint: fuelTypeHint || undefined,
      });
      setLicensePlate('');
      setMake('');
      setModel('');
      setSelectedVehicleId(String(created.id));
      setSuccessMsg('Vehicle ' + created.licensePlate + ' registered successfully.');
      await loadData();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to register vehicle.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!selectedVehicleId) {
      setErrorMsg('Please register or select a vehicle first.');
      return;
    }
    setBusy(true);
    try {
      const bkg = await serviceJobService.createBooking({
        vehicleId: Number(selectedVehicleId),
        packageCode: selectedPackageCode,
        preferredDate,
        timeSlot,
        customerNotes: customerNotes.trim() || undefined,
      });
      setCustomerNotes('');
      setSuccessMsg('Service booked! Reference: ' + bkg.bookingCode);
      await loadData();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Failed to create service booking.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelBooking = async (id: number) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const updated = await serviceJobService.cancelBooking(id);
      setSuccessMsg('Booking ' + updated.bookingCode + ' cancelled.');
      await loadData();
    } catch (err) {
      const e = err as ApiError;
      setErrorMsg(e?.message ?? 'Unable to cancel booking.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title="Customer Service & Vehicle Portal">
      {errorMsg && (
        <div className="mb-5 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 text-sm text-[#0B192C] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Welcome Strip */}
      <div className="nw-card p-5 sm:p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-base sm:text-lg font-bold text-[#0B192C]">
            Welcome, {user?.fullName}
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Register your vehicle, book a periodic service, and track live job progress.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="nw-btn-secondary !py-2 !px-4 !text-xs"
        >
          <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Register Vehicle & Book Service */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="nw-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Car className="w-4 h-4" />
            </span>
            <h3 className="font-heading text-base font-bold text-[#0B192C]">Register Vehicle</h3>
          </div>

          <form onSubmit={handleRegisterVehicle} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  License Plate
                </label>
                <input
                  type="text"
                  required
                  value={licensePlate}
                  onChange={(e) => setLicensePlate(e.target.value)}
                  placeholder="WP CAA-1234"
                  className="nw-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Fuel Preference
                </label>
                <select
                  value={fuelTypeHint}
                  onChange={(e) => setFuelTypeHint(e.target.value)}
                  className="nw-input bg-white"
                >
                  <option value="PETROL_92">Petrol 92</option>
                  <option value="PETROL_95">Petrol 95</option>
                  <option value="AUTO_DIESEL">Auto Diesel</option>
                  <option value="SUPER_DIESEL">Super Diesel</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Make
                </label>
                <input
                  type="text"
                  required
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  placeholder="Toyota"
                  className="nw-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Model
                </label>
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Aqua"
                  className="nw-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Year
                </label>
                <input
                  type="number"
                  required
                  min="1950"
                  max="2030"
                  value={manufactureYear}
                  onChange={(e) => setManufactureYear(e.target.value)}
                  className="nw-input"
                />
              </div>
            </div>

            <button type="submit" disabled={busy} className="nw-btn-secondary w-full py-2.5 text-sm">
              <Plus className="w-4 h-4" />
              <span>Save Vehicle</span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">
              My Vehicles ({vehicles.length})
            </div>
            <div className="space-y-2 text-xs">
              {vehicles.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2 rounded-xl"
                >
                  <span className="font-bold text-[#0B192C]">{v.licensePlate}</span>
                  <span className="text-[#475569]">
                    {v.manufactureYear} {v.make} {v.model}
                  </span>
                </div>
              ))}
              {vehicles.length === 0 && (
                <div className="text-[#64748B]">No vehicles registered yet.</div>
              )}
            </div>
          </div>
        </div>

        <div className="nw-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </span>
            <h3 className="font-heading text-base font-bold text-[#0B192C]">
              Book Vehicle Service
            </h3>
          </div>

          <form onSubmit={handleCreateBooking} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Select Vehicle
              </label>
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="nw-input bg-white"
              >
                <option value="">-- Select registered vehicle --</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.licensePlate} ({v.manufactureYear} {v.make} {v.model})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Service Package
              </label>
              <select
                value={selectedPackageCode}
                onChange={(e) => setSelectedPackageCode(e.target.value)}
                className="nw-input bg-white"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.code}>
                    {pkg.name} - LKR {pkg.basePrice.toLocaleString()} (~{pkg.estimatedMinutes}{' '}
                    mins)
                  </option>
                ))}
              </select>
            </div>

            {selectedPackage && (
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-xs flex items-center justify-between">
                <span className="text-[#475569]">
                  Est. duration: <strong>~{selectedPackage.estimatedMinutes} mins</strong>
                </span>
                <span className="font-heading font-extrabold text-[#2563EB]">
                  LKR {selectedPackage.basePrice.toLocaleString()}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Preferred Date
                </label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="nw-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                  Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="nw-input bg-white"
                >
                  <option value="08:00 AM - 09:30 AM">08:00 AM - 09:30 AM</option>
                  <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                  <option value="11:30 AM - 01:30 PM">11:30 AM - 01:30 PM</option>
                  <option value="02:00 PM - 04:30 PM">02:00 PM - 04:30 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Notes / Concerns (Optional)
              </label>
              <input
                type="text"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="e.g., Check front brake pads noise"
                className="nw-input"
              />
            </div>

            <button type="submit" disabled={busy} className="nw-btn-primary w-full py-3 text-sm">
              <span>{busy ? 'Booking...' : 'Confirm Service Booking'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Bookings & Live Job Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="nw-card p-5 sm:p-6 overflow-x-auto">
          <h3 className="font-heading text-base font-bold text-[#0B192C] mb-3">
            My Bookings ({bookings.length})
          </h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#475569]">
                <th className="py-2 pr-2">Code</th>
                <th className="py-2 pr-2">Vehicle</th>
                <th className="py-2 pr-2">Package</th>
                <th className="py-2 pr-2">Date</th>
                <th className="py-2 pr-2">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8FAFC] transition">
                  <td className="py-2 pr-2 font-mono text-[#0B192C]">{b.bookingCode}</td>
                  <td className="py-2 pr-2 text-[#0F172A]">{b.licensePlate}</td>
                  <td className="py-2 pr-2 text-[#0F172A]">{b.packageName}</td>
                  <td className="py-2 pr-2 text-[#475569]">{b.preferredDate}</td>
                  <td className="py-2 pr-2 font-bold text-[#2563EB]">{b.status}</td>
                  <td className="py-2">
                    {(b.status === 'BOOKED' || b.status === 'CONFIRMED') && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(b.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-[#64748B]">
                    No bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="nw-card p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-3">
            <Wrench className="w-4 h-4 text-[#2563EB]" />
            <h3 className="font-heading text-base font-bold text-[#0B192C]">
              Service Job Progress ({jobs.length})
            </h3>
          </div>
          <div className="space-y-2.5 text-xs">
            {jobs.map((j) => (
              <div
                key={j.id}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-[#0B192C]">
                    {j.jobNumber} - {j.licensePlate} ({j.serviceName})
                  </div>
                  <div className="text-[#475569] mt-0.5">
                    Bay: {j.bayNumber || 'Unassigned'} | Tech:{' '}
                    {j.technicianEmail || 'Pending assignment'}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-[#2563EB]">{j.status}</div>
                  <div className="text-[#0B192C] font-extrabold mt-0.5">
                    LKR {j.totalCost.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
            {jobs.length === 0 && (
              <div className="py-4 text-[#64748B]">No job cards created yet.</div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
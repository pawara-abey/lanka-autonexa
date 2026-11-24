package com.autonexa.servicejob.service;

import com.autonexa.servicejob.dto.*;
import com.autonexa.servicejob.model.*;
import com.autonexa.servicejob.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ServiceJobService {

    private final CustomerVehicleRepository vehicleRepository;
    private final ServicePackageRepository packageRepository;
    private final ServiceBookingRepository bookingRepository;
    private final ServiceJobCardRepository jobCardRepository;

    public ServiceJobService(
            CustomerVehicleRepository vehicleRepository,
            ServicePackageRepository packageRepository,
            ServiceBookingRepository bookingRepository,
            ServiceJobCardRepository jobCardRepository) {
        this.vehicleRepository = vehicleRepository;
        this.packageRepository = packageRepository;
        this.bookingRepository = bookingRepository;
        this.jobCardRepository = jobCardRepository;
    }

    @Transactional
    public VehicleResponse registerVehicle(CreateVehicleRequest request, String ownerEmail) {
        String plate = request.licensePlate().trim().toUpperCase();
        if (vehicleRepository.existsByLicensePlate(plate)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vehicle with this license plate is already registered");
        }

        CustomerVehicle vehicle = new CustomerVehicle();
        vehicle.setOwnerEmail(ownerEmail);
        vehicle.setLicensePlate(plate);
        vehicle.setMake(request.make().trim());
        vehicle.setModel(request.model().trim());
        vehicle.setManufactureYear(request.manufactureYear());
        vehicle.setFuelTypeHint(request.fuelTypeHint() != null ? request.fuelTypeHint().trim() : null);

        return toVehicleResponse(vehicleRepository.save(vehicle));
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> getVehicles(String requesterEmail, boolean isAdmin) {
        List<CustomerVehicle> list = isAdmin
                ? vehicleRepository.findAll()
                : vehicleRepository.findAllByOwnerEmailOrderByCreatedAtDesc(requesterEmail);
        return list.stream().map(this::toVehicleResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ServicePackageResponse> getServicePackages() {
        return packageRepository.findAllByActiveTrueOrderByIdAsc().stream()
                .map(p -> new ServicePackageResponse(
                        p.getId(),
                        p.getCode(),
                        p.getName(),
                        p.getDescription(),
                        p.getBasePrice(),
                        p.getEstimatedMinutes()
                ))
                .toList();
    }

    @Transactional
    public BookingResponse createBooking(CreateBookingRequest request, String customerEmail) {
        CustomerVehicle vehicle = vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));

        if (!vehicle.getOwnerEmail().equalsIgnoreCase(customerEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only book services for your own vehicle");
        }

        ServicePackage pkg = packageRepository.findByCode(request.packageCode().trim().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service package not found"));

        ServiceBooking booking = new ServiceBooking();
        booking.setBookingCode("BKG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setCustomerEmail(customerEmail);
        booking.setVehicle(vehicle);
        booking.setServicePackage(pkg);
        booking.setPreferredDate(request.preferredDate());
        booking.setTimeSlot(request.timeSlot().trim());
        booking.setCustomerNotes(request.customerNotes() != null ? request.customerNotes().trim() : null);
        booking.setStatus(BookingStatus.BOOKED);

        ServiceBooking savedBooking = bookingRepository.save(booking);

        ServiceJobCard jobCard = new ServiceJobCard();
        jobCard.setJobNumber("JOB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        jobCard.setBooking(savedBooking);
        jobCard.setStatus(JobCardStatus.PENDING);
        jobCard.setLabourCost(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        jobCard.setPartsCost(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        jobCard.setTotalCost(pkg.getBasePrice().setScale(2, RoundingMode.HALF_UP));
        jobCardRepository.save(jobCard);

        return toBookingResponse(savedBooking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getBookings(String requesterEmail, boolean isPrivileged) {
        List<ServiceBooking> list = isPrivileged
                ? bookingRepository.findAllByOrderByCreatedAtDesc()
                : bookingRepository.findAllByCustomerEmailOrderByCreatedAtDesc(requesterEmail);
        return list.stream().map(this::toBookingResponse).toList();
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, String requesterEmail, boolean isPrivileged) {
        ServiceBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        if (!isPrivileged && !booking.getCustomerEmail().equalsIgnoreCase(requesterEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to cancel this booking");
        }

        if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot cancel a booking that is in progress or completed");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        ServiceBooking saved = bookingRepository.save(booking);

        jobCardRepository.findByBookingId(bookingId).ifPresent(job -> {
            if (job.getStatus() != JobCardStatus.COMPLETED) {
                job.setStatus(JobCardStatus.CANCELLED);
                jobCardRepository.save(job);
            }
        });

        return toBookingResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<JobCardResponse> getJobCards(String requesterEmail, String role) {
        List<ServiceJobCard> list;
        if ("SERVICE_TECHNICIAN".equals(role)) {
            List<ServiceJobCard> assigned = jobCardRepository.findAllByTechnicianEmailOrderByUpdatedAtDesc(requesterEmail);
            list = assigned.isEmpty() ? jobCardRepository.findAllByOrderByUpdatedAtDesc() : assigned;
        } else if ("ADMIN".equals(role) || "CUSTOMER_RELATIONS_OFFICER".equals(role) || "ACCOUNTS_OFFICER".equals(role)) {
            list = jobCardRepository.findAllByOrderByUpdatedAtDesc();
        } else {
            list = jobCardRepository.findAllByOrderByUpdatedAtDesc().stream()
                    .filter(j -> j.getBooking().getCustomerEmail().equalsIgnoreCase(requesterEmail))
                    .toList();
        }
        return list.stream().map(this::toJobCardResponse).toList();
    }

    @Transactional
    public JobCardResponse updateJobCard(Long jobId, UpdateJobCardRequest request) {
        ServiceJobCard job = jobCardRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job card not found"));

        if (request.bayNumber() != null) {
            job.setBayNumber(request.bayNumber().trim().isEmpty() ? null : request.bayNumber().trim().toUpperCase());
        }
        if (request.technicianEmail() != null) {
            job.setTechnicianEmail(request.technicianEmail().trim().isEmpty() ? null : request.technicianEmail().trim());
        }
        if (request.diagnosticNotes() != null) {
            job.setDiagnosticNotes(request.diagnosticNotes().trim());
        }

        BigDecimal labour = request.labourCost() != null
                ? request.labourCost().setScale(2, RoundingMode.HALF_UP)
                : job.getLabourCost();
        BigDecimal parts = request.partsCost() != null
                ? request.partsCost().setScale(2, RoundingMode.HALF_UP)
                : job.getPartsCost();
        BigDecimal basePrice = job.getBooking().getServicePackage().getBasePrice().setScale(2, RoundingMode.HALF_UP);

        job.setLabourCost(labour);
        job.setPartsCost(parts);
        job.setTotalCost(basePrice.add(labour).add(parts).setScale(2, RoundingMode.HALF_UP));

        if (request.status() != null) {
            job.setStatus(request.status());
            ServiceBooking booking = job.getBooking();
            if (request.status() == JobCardStatus.IN_BAY || request.status() == JobCardStatus.IN_PROGRESS) {
                if (job.getStartedAt() == null) {
                    job.setStartedAt(Instant.now());
                }
                booking.setStatus(BookingStatus.IN_PROGRESS);
                bookingRepository.save(booking);
            } else if (request.status() == JobCardStatus.COMPLETED) {
                if (job.getStartedAt() == null) {
                    job.setStartedAt(Instant.now());
                }
                job.setCompletedAt(Instant.now());
                booking.setStatus(BookingStatus.COMPLETED);
                bookingRepository.save(booking);
            } else if (request.status() == JobCardStatus.CANCELLED) {
                booking.setStatus(BookingStatus.CANCELLED);
                bookingRepository.save(booking);
            }
        }

        return toJobCardResponse(jobCardRepository.save(job));
    }

    private VehicleResponse toVehicleResponse(CustomerVehicle v) {
        return new VehicleResponse(
                v.getId(),
                v.getOwnerEmail(),
                v.getLicensePlate(),
                v.getMake(),
                v.getModel(),
                v.getManufactureYear(),
                v.getFuelTypeHint(),
                v.getCreatedAt()
        );
    }

    private BookingResponse toBookingResponse(ServiceBooking b) {
        CustomerVehicle v = b.getVehicle();
        ServicePackage p = b.getServicePackage();
        String summary = v.getManufactureYear() + " " + v.getMake() + " " + v.getModel();
        return new BookingResponse(
                b.getId(),
                b.getBookingCode(),
                b.getCustomerEmail(),
                v.getId(),
                v.getLicensePlate(),
                summary,
                p.getCode(),
                p.getName(),
                p.getBasePrice(),
                b.getPreferredDate(),
                b.getTimeSlot(),
                b.getCustomerNotes(),
                b.getStatus(),
                b.getCreatedAt()
        );
    }

    private JobCardResponse toJobCardResponse(ServiceJobCard j) {
        ServiceBooking b = j.getBooking();
        CustomerVehicle v = b.getVehicle();
        String summary = v.getManufactureYear() + " " + v.getMake() + " " + v.getModel();
        return new JobCardResponse(
                j.getId(),
                j.getJobNumber(),
                b.getId(),
                b.getBookingCode(),
                b.getCustomerEmail(),
                v.getLicensePlate(),
                summary,
                b.getServicePackage().getName(),
                j.getBayNumber(),
                j.getTechnicianEmail(),
                j.getStatus(),
                j.getDiagnosticNotes(),
                j.getLabourCost(),
                j.getPartsCost(),
                j.getTotalCost(),
                j.getStartedAt(),
                j.getCompletedAt(),
                j.getUpdatedAt()
        );
    }
}
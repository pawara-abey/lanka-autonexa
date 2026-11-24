package com.autonexa.inventory.service;

import com.autonexa.inventory.dto.*;
import com.autonexa.inventory.model.*;
import com.autonexa.inventory.repository.*;
import com.autonexa.servicejob.model.ServiceJobCard;
import com.autonexa.servicejob.repository.ServiceJobCardRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;

@Service
public class InventoryService {

    private final SparePartRepository sparePartRepository;
    private final SparePartMovementRepository movementRepository;
    private final JobPartUsageRepository usageRepository;
    private final ServiceJobCardRepository jobCardRepository;

    public InventoryService(
            SparePartRepository sparePartRepository,
            SparePartMovementRepository movementRepository,
            JobPartUsageRepository usageRepository,
            ServiceJobCardRepository jobCardRepository) {
        this.sparePartRepository = sparePartRepository;
        this.movementRepository = movementRepository;
        this.usageRepository = usageRepository;
        this.jobCardRepository = jobCardRepository;
    }

    @Transactional(readOnly = true)
    public List<SparePartResponse> getParts() {
        return sparePartRepository.findAllByActiveTrueOrderByNameAsc().stream()
                .map(this::toPartResponse)
                .toList();
    }

    @Transactional
    public SparePartResponse createPart(CreateSparePartRequest request, String actorEmail) {
        String code = request.partCode().trim().toUpperCase();
        if (sparePartRepository.existsByPartCode(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Spare part code already exists");
        }

        SparePart part = new SparePart();
        part.setPartCode(code);
        part.setName(request.name().trim());
        part.setCategory(request.category().trim().toUpperCase());
        part.setUnitPrice(request.unitPrice().setScale(2, RoundingMode.HALF_UP));
        part.setStockQuantity(request.stockQuantity());
        part.setReorderLevel(request.reorderLevel());
        part.setSupplierName(request.supplierName() != null ? request.supplierName().trim() : null);
        part.setActive(true);

        SparePart saved = sparePartRepository.save(part);

        if (request.stockQuantity() > 0) {
            recordMovement(saved, "RESTOCK", request.stockQuantity(), code, "Initial stock", actorEmail);
        }

        return toPartResponse(saved);
    }

    @Transactional
    public SparePartResponse restockPart(RestockPartRequest request, String actorEmail) {
        SparePart lockedPart = sparePartRepository.findByIdForUpdate(request.partId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Spare part not found"));

        int newQty = lockedPart.getStockQuantity() + request.quantityAdded();
        lockedPart.setStockQuantity(newQty);
        SparePart saved = sparePartRepository.save(lockedPart);

        recordMovement(
                saved,
                "RESTOCK",
                request.quantityAdded(),
                request.referenceCode(),
                request.notes(),
                actorEmail
        );

        return toPartResponse(saved);
    }

    @Transactional
    public JobPartUsageResponse issuePartToJob(IssuePartToJobRequest request, String actorEmail) {
        ServiceJobCard job = jobCardRepository.findById(request.jobCardId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service job card not found"));

        SparePart lockedPart = sparePartRepository.findByIdForUpdate(request.partId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Spare part not found"));

        if (!lockedPart.isActive()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Spare part is inactive");
        }

        int qtyUsed = request.quantityUsed();
        if (lockedPart.getStockQuantity() < qtyUsed) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Insufficient spare part stock. Available: " + lockedPart.getStockQuantity()
            );
        }

        lockedPart.setStockQuantity(lockedPart.getStockQuantity() - qtyUsed);
        sparePartRepository.save(lockedPart);

        recordMovement(
                lockedPart,
                "ISSUE",
                -qtyUsed,
                job.getJobNumber(),
                "Issued to job card " + job.getJobNumber(),
                actorEmail
        );

        BigDecimal unitPrice = lockedPart.getUnitPrice().setScale(2, RoundingMode.HALF_UP);
        BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(qtyUsed)).setScale(2, RoundingMode.HALF_UP);

        JobPartUsage usage = new JobPartUsage();
        usage.setJobCard(job);
        usage.setPart(lockedPart);
        usage.setQuantityUsed(qtyUsed);
        usage.setUnitPrice(unitPrice);
        usage.setLineTotal(lineTotal);
        usage.setUsedByEmail(actorEmail);

        JobPartUsage savedUsage = usageRepository.save(usage);

        BigDecimal updatedPartsCost = job.getPartsCost().add(lineTotal).setScale(2, RoundingMode.HALF_UP);
        BigDecimal basePrice = job.getBooking().getServicePackage().getBasePrice().setScale(2, RoundingMode.HALF_UP);
        BigDecimal labourCost = job.getLabourCost().setScale(2, RoundingMode.HALF_UP);

        job.setPartsCost(updatedPartsCost);
        job.setTotalCost(basePrice.add(labourCost).add(updatedPartsCost).setScale(2, RoundingMode.HALF_UP));
        jobCardRepository.save(job);

        return toUsageResponse(savedUsage);
    }

    @Transactional(readOnly = true)
    public List<JobPartUsageResponse> getUsages(Long jobCardId) {
        List<JobPartUsage> list = jobCardId != null
                ? usageRepository.findAllByJobCardIdOrderByUsedAtDesc(jobCardId)
                : usageRepository.findTop100ByOrderByUsedAtDesc();
        return list.stream().map(this::toUsageResponse).toList();
    }

    private void recordMovement(
            SparePart part,
            String type,
            int delta,
            String refCode,
            String notes,
            String actorEmail) {
        SparePartMovement movement = new SparePartMovement();
        movement.setPart(part);
        movement.setMovementType(type);
        movement.setQuantityDelta(delta);
        movement.setReferenceCode(refCode != null && !refCode.isBlank() ? refCode.trim() : null);
        movement.setNotes(notes != null && !notes.isBlank() ? notes.trim() : null);
        movement.setActorEmail(actorEmail);
        movementRepository.save(movement);
    }

    private SparePartResponse toPartResponse(SparePart p) {
        boolean isLow = p.getStockQuantity() <= p.getReorderLevel();
        return new SparePartResponse(
                p.getId(),
                p.getPartCode(),
                p.getName(),
                p.getCategory(),
                p.getUnitPrice(),
                p.getStockQuantity(),
                p.getReorderLevel(),
                isLow,
                p.getSupplierName(),
                p.getUpdatedAt()
        );
    }

    private JobPartUsageResponse toUsageResponse(JobPartUsage u) {
        ServiceJobCard job = u.getJobCard();
        return new JobPartUsageResponse(
                u.getId(),
                job.getId(),
                job.getJobNumber(),
                job.getBooking().getVehicle().getLicensePlate(),
                u.getPart().getId(),
                u.getPart().getPartCode(),
                u.getPart().getName(),
                u.getQuantityUsed(),
                u.getUnitPrice(),
                u.getLineTotal(),
                u.getUsedByEmail(),
                u.getUsedAt()
        );
    }
}

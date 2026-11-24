package com.autonexa.fuel.service;

import com.autonexa.fuel.dto.*;
import com.autonexa.fuel.model.*;
import com.autonexa.fuel.repository.*;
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
public class FuelService {

    private final FuelTypeRepository fuelTypeRepository;
    private final FuelPumpRepository fuelPumpRepository;
    private final FuelRefillRepository fuelRefillRepository;
    private final FuelSaleRepository fuelSaleRepository;

    public FuelService(
            FuelTypeRepository fuelTypeRepository,
            FuelPumpRepository fuelPumpRepository,
            FuelRefillRepository fuelRefillRepository,
            FuelSaleRepository fuelSaleRepository) {
        this.fuelTypeRepository = fuelTypeRepository;
        this.fuelPumpRepository = fuelPumpRepository;
        this.fuelRefillRepository = fuelRefillRepository;
        this.fuelSaleRepository = fuelSaleRepository;
    }

    @Transactional(readOnly = true)
    public List<FuelTypeResponse> getAllFuelTypes() {
        return fuelTypeRepository.findAll().stream()
                .map(this::toFuelTypeResponse)
                .toList();
    }

    @Transactional
    public FuelTypeResponse updatePrice(FuelCode code, UpdateFuelPriceRequest request) {
        FuelType fuel = fuelTypeRepository.findByCode(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fuel type not found"));
        fuel.setUnitPrice(request.unitPrice().setScale(2, RoundingMode.HALF_UP));
        return toFuelTypeResponse(fuelTypeRepository.save(fuel));
    }

    @Transactional(readOnly = true)
    public List<PumpResponse> getAllPumps() {
        return fuelPumpRepository.findAllByActiveTrueOrderByPumpCodeAsc().stream()
                .map(this::toPumpResponse)
                .toList();
    }

    @Transactional
    public PumpResponse createPump(CreatePumpRequest request) {
        String code = request.pumpCode().trim().toUpperCase();
        if (fuelPumpRepository.existsByPumpCode(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Pump code already exists");
        }
        FuelType fuel = fuelTypeRepository.findByCode(request.fuelCode())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fuel type not found"));

        FuelPump pump = new FuelPump();
        pump.setPumpCode(code);
        pump.setPumpName(request.pumpName().trim());
        pump.setFuelType(fuel);
        pump.setStatus(PumpStatus.AVAILABLE);
        pump.setActive(true);
        return toPumpResponse(fuelPumpRepository.save(pump));
    }

    @Transactional
    public PumpResponse updatePump(Long id, UpdatePumpRequest request) {
        FuelPump pump = fuelPumpRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pump not found"));
        FuelType fuel = fuelTypeRepository.findByCode(request.fuelCode())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fuel type not found"));

        pump.setPumpName(request.pumpName().trim());
        pump.setFuelType(fuel);
        pump.setStatus(request.status());
        pump.setActive(request.active());
        return toPumpResponse(fuelPumpRepository.save(pump));
    }

    @Transactional
    public void deletePump(Long id) {
        FuelPump pump = fuelPumpRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pump not found"));
        pump.setActive(false);
        pump.setStatus(PumpStatus.OFFLINE);
        fuelPumpRepository.save(pump);
    }

    @Transactional
    public RefillResponse recordRefill(CreateRefillRequest request, String actorEmail) {
        FuelType fuel = fuelTypeRepository.findByCode(request.fuelCode())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fuel type not found"));

        FuelType lockedFuel = fuelTypeRepository.findByIdForUpdate(fuel.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fuel type not found"));

        BigDecimal litresToAdd = request.litresAdded().setScale(3, RoundingMode.HALF_UP);
        BigDecimal newStock = lockedFuel.getStockLitres().add(litresToAdd);
        if (newStock.compareTo(lockedFuel.getTankCapacityLitres()) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Refill exceeds tank capacity");
        }

        lockedFuel.setStockLitres(newStock);
        fuelTypeRepository.save(lockedFuel);

        FuelRefill refill = new FuelRefill();
        refill.setFuelType(lockedFuel);
        refill.setLitresAdded(litresToAdd);
        refill.setSupplierName(request.supplierName());
        refill.setDeliveryReference(request.deliveryReference());
        refill.setRecordedByEmail(actorEmail);
        refill.setRefilledAt(Instant.now());

        FuelRefill saved = fuelRefillRepository.save(refill);
        return new RefillResponse(
                saved.getId(),
                lockedFuel.getCode().name(),
                lockedFuel.getName(),
                saved.getLitresAdded(),
                saved.getSupplierName(),
                saved.getDeliveryReference(),
                saved.getRecordedByEmail(),
                saved.getRefilledAt()
        );
    }

    @Transactional(readOnly = true)
    public List<RefillResponse> getRecentRefills() {
        return fuelRefillRepository.findTop50ByOrderByRefilledAtDesc().stream()
                .map(r -> new RefillResponse(
                        r.getId(),
                        r.getFuelType().getCode().name(),
                        r.getFuelType().getName(),
                        r.getLitresAdded(),
                        r.getSupplierName(),
                        r.getDeliveryReference(),
                        r.getRecordedByEmail(),
                        r.getRefilledAt()
                ))
                .toList();
    }

    @Transactional
    public FuelSaleResponse recordSale(CreateFuelSaleRequest request, String attendantEmail) {
        FuelPump pump = fuelPumpRepository.findById(request.pumpId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fuel pump not found"));

        if (!pump.isActive() || pump.getStatus() == PumpStatus.MAINTENANCE || pump.getStatus() == PumpStatus.OFFLINE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Selected fuel pump is not available");
        }

        FuelType lockedFuel = fuelTypeRepository.findByIdForUpdate(pump.getFuelType().getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fuel type not found"));

        BigDecimal litres = request.litres().setScale(3, RoundingMode.HALF_UP);
        if (lockedFuel.getStockLitres().compareTo(litres) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Insufficient fuel stock. Available: " + lockedFuel.getStockLitres() + " L"
            );
        }

        lockedFuel.setStockLitres(lockedFuel.getStockLitres().subtract(litres));
        fuelTypeRepository.save(lockedFuel);

        BigDecimal unitPrice = lockedFuel.getUnitPrice().setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = unitPrice.multiply(litres).setScale(2, RoundingMode.HALF_UP);

        FuelSale sale = new FuelSale();
        sale.setReceiptNumber("RCP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        sale.setPump(pump);
        sale.setFuelType(lockedFuel);
        sale.setAttendantEmail(attendantEmail);
        sale.setLitres(litres);
        sale.setUnitPrice(unitPrice);
        sale.setTotalAmount(totalAmount);
        sale.setPaymentMethod(request.paymentMethod());
        sale.setSoldAt(Instant.now());

        FuelSale saved = fuelSaleRepository.save(sale);
        return toSaleResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<FuelSaleResponse> getRecentSales() {
        return fuelSaleRepository.findTop100ByOrderBySoldAtDesc().stream()
                .map(this::toSaleResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public FuelSummaryResponse getSummary() {
        List<FuelTypeResponse> fuelResponses = getAllFuelTypes();
        List<FuelSale> sales = fuelSaleRepository.findAll();

        BigDecimal totalLitres = sales.stream()
                .map(FuelSale::getLitres)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalRevenue = sales.stream()
                .map(FuelSale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long lowStockCount = fuelResponses.stream()
                .filter(FuelTypeResponse::lowStock)
                .count();

        return new FuelSummaryResponse(
                totalLitres,
                totalRevenue,
                sales.size(),
                lowStockCount,
                fuelResponses
        );
    }

    private FuelTypeResponse toFuelTypeResponse(FuelType f) {
        boolean isLow = f.getStockLitres().compareTo(f.getLowStockThresholdLitres()) <= 0;
        return new FuelTypeResponse(
                f.getId(),
                f.getCode().name(),
                f.getName(),
                f.getUnitPrice(),
                f.getStockLitres(),
                f.getTankCapacityLitres(),
                f.getLowStockThresholdLitres(),
                isLow,
                f.getUpdatedAt()
        );
    }

    private PumpResponse toPumpResponse(FuelPump p) {
        return new PumpResponse(
                p.getId(),
                p.getPumpCode(),
                p.getPumpName(),
                p.getFuelType().getId(),
                p.getFuelType().getCode().name(),
                p.getFuelType().getName(),
                p.getStatus(),
                p.isActive()
        );
    }

    private FuelSaleResponse toSaleResponse(FuelSale s) {
        return new FuelSaleResponse(
                s.getId(),
                s.getReceiptNumber(),
                s.getPump().getId(),
                s.getPump().getPumpCode(),
                s.getFuelType().getCode().name(),
                s.getFuelType().getName(),
                s.getAttendantEmail(),
                s.getLitres(),
                s.getUnitPrice(),
                s.getTotalAmount(),
                s.getPaymentMethod(),
                s.getSoldAt()
        );
    }
}

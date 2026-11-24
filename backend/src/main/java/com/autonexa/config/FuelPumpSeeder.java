package com.autonexa.config;

import com.autonexa.fuel.model.FuelCode;
import com.autonexa.fuel.model.FuelPump;
import com.autonexa.fuel.model.PumpStatus;
import com.autonexa.fuel.repository.FuelPumpRepository;
import com.autonexa.fuel.repository.FuelTypeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FuelPumpSeeder implements CommandLineRunner {

    private final FuelPumpRepository fuelPumpRepository;
    private final FuelTypeRepository fuelTypeRepository;

    public FuelPumpSeeder(FuelPumpRepository fuelPumpRepository, FuelTypeRepository fuelTypeRepository) {
        this.fuelPumpRepository = fuelPumpRepository;
        this.fuelTypeRepository = fuelTypeRepository;
    }

    @Override
    public void run(String... args) {
        if (fuelPumpRepository.count() > 0) {
            return;
        }

        List<PumpSeed> seeds = List.of(
                new PumpSeed("PUMP-01", "Pump 01 - Petrol 92", "PETROL_92"),
                new PumpSeed("PUMP-02", "Pump 02 - Petrol 95", "PETROL_95"),
                new PumpSeed("PUMP-03", "Pump 03 - Auto Diesel", "AUTO_DIESEL"),
                new PumpSeed("PUMP-04", "Pump 04 - Super Diesel", "SUPER_DIESEL"),
                new PumpSeed("PUMP-05", "Pump 05 - Kerosene", "KEROSENE")
        );

        for (PumpSeed seed : seeds) {
            fuelTypeRepository.findByCode(FuelCode.valueOf(seed.fuelCode())).ifPresent(ft -> {
                FuelPump pump = new FuelPump();
                pump.setPumpCode(seed.code());
                pump.setPumpName(seed.name());
                pump.setFuelType(ft);
                pump.setStatus(PumpStatus.AVAILABLE);
                pump.setActive(true);
                fuelPumpRepository.save(pump);
            });
        }
    }

    private record PumpSeed(String code, String name, String fuelCode) {}
}
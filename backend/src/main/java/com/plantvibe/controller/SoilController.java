package com.plantvibe.controller;

import com.plantvibe.dto.SoilDataRequest;
import com.plantvibe.dto.SoilDataResponse;
import com.plantvibe.dto.SoilHistoryResponse;
import com.plantvibe.entity.SoilReading;
import com.plantvibe.repository.SoilReadingRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/sensors/soil")
@CrossOrigin(origins = "http://localhost:3000")
public class SoilController {
    
    @Autowired
    private SoilReadingRepository soilReadingRepository;
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> collectSoilData(@Valid @RequestBody SoilDataRequest request) {
        try {
            LocalDateTime timestamp = request.getTs() != null 
                ? LocalDateTime.ofEpochSecond(request.getTs() / 1000, 0, ZoneOffset.UTC)
                : LocalDateTime.now();
            
            SoilReading reading = new SoilReading(request.getDeviceId(), request.getMoisture(), timestamp);
            soilReadingRepository.save(reading);
            
            Map<String, Object> response = new HashMap<>();
            response.put("ok", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("ok", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/latest")
    public ResponseEntity<SoilDataResponse> getLatestReading(@RequestParam String deviceId) {
        return soilReadingRepository.findFirstByDeviceIdOrderByTsDesc(deviceId)
            .map(reading -> ResponseEntity.ok(new SoilDataResponse(
                reading.getDeviceId(), 
                reading.getMoisture(), 
                reading.getTs()
            )))
            .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/history")
    public ResponseEntity<SoilHistoryResponse> getHistory(
            @RequestParam String deviceId, 
            @RequestParam(defaultValue = "24h") String range) {
        
        LocalDateTime since = LocalDateTime.now().minusHours(24); // Default 24h
        
        if ("7d".equals(range)) {
            since = LocalDateTime.now().minusDays(7);
        } else if ("30d".equals(range)) {
            since = LocalDateTime.now().minusDays(30);
        }
        
        List<SoilReading> readings = soilReadingRepository.findByDeviceIdAndTsAfterOrderByTsAsc(deviceId, since);
        
        List<SoilHistoryResponse.DataPoint> points = readings.stream()
            .map(reading -> new SoilHistoryResponse.DataPoint(
                reading.getTs().toString(),
                reading.getMoisture()
            ))
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(new SoilHistoryResponse(deviceId, points));
    }
    
    @GetMapping("/all")
    public ResponseEntity<SoilHistoryResponse> getAllReadings(@RequestParam(defaultValue = "24h") String range) {
        LocalDateTime since = LocalDateTime.now().minusHours(24); // Default 24h
        
        if ("7d".equals(range)) {
            since = LocalDateTime.now().minusDays(7);
        } else if ("30d".equals(range)) {
            since = LocalDateTime.now().minusDays(30);
        }
        
        List<SoilReading> readings = soilReadingRepository.findByTsAfterOrderByTsAsc(since);
        
        List<SoilHistoryResponse.DataPoint> points = readings.stream()
            .map(reading -> new SoilHistoryResponse.DataPoint(
                reading.getTs().toString(),
                reading.getMoisture()
            ))
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(new SoilHistoryResponse("all", points));
    }
}

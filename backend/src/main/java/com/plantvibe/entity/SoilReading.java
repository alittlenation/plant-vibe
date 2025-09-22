package com.plantvibe.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "soil_reading", indexes = {
    @Index(name = "idx_device_ts", columnList = "device_id, ts DESC")
})
public class SoilReading {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "device_id", length = 64, nullable = false)
    @Size(min = 1, max = 64)
    @NotNull
    private String deviceId;
    
    @Column(name = "moisture", nullable = false)
    @Min(0)
    @Max(100)
    @NotNull
    private Integer moisture;
    
    @Column(name = "ts", nullable = false)
    @NotNull
    private LocalDateTime ts;
    
    public SoilReading() {
        this.ts = LocalDateTime.now();
    }
    
    public SoilReading(String deviceId, Integer moisture) {
        this();
        this.deviceId = deviceId;
        this.moisture = moisture;
    }
    
    public SoilReading(String deviceId, Integer moisture, LocalDateTime ts) {
        this.deviceId = deviceId;
        this.moisture = moisture;
        this.ts = ts;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getDeviceId() {
        return deviceId;
    }
    
    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }
    
    public Integer getMoisture() {
        return moisture;
    }
    
    public void setMoisture(Integer moisture) {
        this.moisture = moisture;
    }
    
    public LocalDateTime getTs() {
        return ts;
    }
    
    public void setTs(LocalDateTime ts) {
        this.ts = ts;
    }
}

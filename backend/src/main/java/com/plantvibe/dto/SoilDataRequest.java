package com.plantvibe.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class SoilDataRequest {
    
    @NotNull
    @Size(min = 1, max = 64)
    private String deviceId;
    
    @NotNull
    @Min(0)
    @Max(100)
    private Integer moisture;
    
    private Long ts; // Optional timestamp in milliseconds
    
    public SoilDataRequest() {}
    
    public SoilDataRequest(String deviceId, Integer moisture) {
        this.deviceId = deviceId;
        this.moisture = moisture;
    }
    
    public SoilDataRequest(String deviceId, Integer moisture, Long ts) {
        this.deviceId = deviceId;
        this.moisture = moisture;
        this.ts = ts;
    }
    
    // Getters and Setters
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
    
    public Long getTs() {
        return ts;
    }
    
    public void setTs(Long ts) {
        this.ts = ts;
    }
}

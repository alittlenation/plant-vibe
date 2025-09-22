package com.plantvibe.dto;

import java.time.LocalDateTime;

public class SoilDataResponse {
    
    private String deviceId;
    private Integer value;
    private String ts;
    
    public SoilDataResponse() {}
    
    public SoilDataResponse(String deviceId, Integer value, LocalDateTime ts) {
        this.deviceId = deviceId;
        this.value = value;
        this.ts = ts.toString();
    }
    
    // Getters and Setters
    public String getDeviceId() {
        return deviceId;
    }
    
    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }
    
    public Integer getValue() {
        return value;
    }
    
    public void setValue(Integer value) {
        this.value = value;
    }
    
    public String getTs() {
        return ts;
    }
    
    public void setTs(String ts) {
        this.ts = ts;
    }
}

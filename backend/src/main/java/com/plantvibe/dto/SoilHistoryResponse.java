package com.plantvibe.dto;

import java.util.List;

public class SoilHistoryResponse {
    
    private String deviceId;
    private List<DataPoint> points;
    
    public SoilHistoryResponse() {}
    
    public SoilHistoryResponse(String deviceId, List<DataPoint> points) {
        this.deviceId = deviceId;
        this.points = points;
    }
    
    // Getters and Setters
    public String getDeviceId() {
        return deviceId;
    }
    
    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }
    
    public List<DataPoint> getPoints() {
        return points;
    }
    
    public void setPoints(List<DataPoint> points) {
        this.points = points;
    }
    
    public static class DataPoint {
        private String ts;
        private Integer value;
        
        public DataPoint() {}
        
        public DataPoint(String ts, Integer value) {
            this.ts = ts;
            this.value = value;
        }
        
        // Getters and Setters
        public String getTs() {
            return ts;
        }
        
        public void setTs(String ts) {
            this.ts = ts;
        }
        
        public Integer getValue() {
            return value;
        }
        
        public void setValue(Integer value) {
            this.value = value;
        }
    }
}

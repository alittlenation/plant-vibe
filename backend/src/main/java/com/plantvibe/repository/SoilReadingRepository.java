package com.plantvibe.repository;

import com.plantvibe.entity.SoilReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SoilReadingRepository extends JpaRepository<SoilReading, Long> {
    
    Optional<SoilReading> findFirstByDeviceIdOrderByTsDesc(String deviceId);
    
    @Query("SELECT s FROM SoilReading s WHERE s.deviceId = :deviceId AND s.ts >= :since ORDER BY s.ts ASC")
    List<SoilReading> findByDeviceIdAndTsAfterOrderByTsAsc(@Param("deviceId") String deviceId, @Param("since") LocalDateTime since);
    
    @Query("SELECT s FROM SoilReading s WHERE s.deviceId = :deviceId ORDER BY s.ts DESC")
    List<SoilReading> findByDeviceIdOrderByTsDesc(@Param("deviceId") String deviceId);
    
    @Query("SELECT s FROM SoilReading s WHERE s.ts >= :since ORDER BY s.ts ASC")
    List<SoilReading> findByTsAfterOrderByTsAsc(@Param("since") LocalDateTime since);
}

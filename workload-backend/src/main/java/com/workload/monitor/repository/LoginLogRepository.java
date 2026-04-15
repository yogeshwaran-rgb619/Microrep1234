package com.workload.monitor.repository;

import com.workload.monitor.entity.LoginLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface LoginLogRepository extends JpaRepository<LoginLog, Long> {

    // ✅ EXISTING METHOD — unchanged
    @Query("""
        SELECT l FROM LoginLog l
        LEFT JOIN FETCH l.user
        ORDER BY l.loginTime DESC
    """)
    List<LoginLog> findAllWithUser();

    // ✅ EXISTING METHOD — unchanged
    Optional<LoginLog> findTopByStatusOrderByLoginTimeDesc(String status);

    // ✅ NEW METHOD — pagination + filters
    @Query("""
        SELECT l FROM LoginLog l
        LEFT JOIN l.user u
        WHERE (:status IS NULL OR l.status = :status)
          AND (:email IS NULL OR l.email LIKE %:email%)
          AND (:startDate IS NULL OR l.loginTime >= :startDate)
          AND (:endDate IS NULL OR l.loginTime <= :endDate)
    """)
    Page<LoginLog> findWithFilters(
            @Param("status") String status,
            @Param("email") String email,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable
    );
}
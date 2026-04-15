package com.workload.monitor.repository;

import com.workload.monitor.entity.BurnoutResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface BurnoutResultRepository extends JpaRepository<BurnoutResult, Long> {

    Optional<BurnoutResult> findTopByUserIdOrderByCalculatedAtDesc(Long userId);

    @Query("""
        SELECT br FROM BurnoutResult br
        JOIN FETCH br.user u
    """)
    List<BurnoutResult> findAllWithUser();
}

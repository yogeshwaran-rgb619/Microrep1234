package com.workload.monitor.repository;
import com.workload.monitor.entity.WorkloadEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface WorkloadEntryRepository extends JpaRepository<WorkloadEntry, Long> {

    @Query("""
        SELECT w FROM WorkloadEntry w
        JOIN FETCH w.user u
        WHERE u.id = :userId
          AND w.entryDate BETWEEN :start AND :end
        ORDER BY w.entryDate ASC
    """)
    List<WorkloadEntry> findByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    @Query("""
        SELECT w FROM WorkloadEntry w
        JOIN FETCH w.user u
        WHERE u.reportingManager.id = :managerId
          AND w.entryDate BETWEEN :start AND :end
        ORDER BY w.entryDate ASC
    """)
    List<WorkloadEntry> findTeamEntriesByDateRange(
            @Param("managerId") Long managerId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    @Query("SELECT COUNT(w) FROM WorkloadEntry w WHERE w.entryDate = :today")
    long countTodayEntries(@Param("today") LocalDate today);
}
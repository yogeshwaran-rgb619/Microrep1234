package com.workload.monitor.repository;

import com.workload.monitor.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    @Query("""
            SELECT u FROM User u
            JOIN FETCH u.role
            LEFT JOIN FETCH u.reportingManager
            WHERE u.email = :email
        """)
    Optional<User> findByEmailWithDetails(@Param("email") String email);

    boolean existsByEmail(String email); 
    boolean existsByUsername(String username);

    @Query("""
    	    SELECT u FROM User u
    	    JOIN FETCH u.role
    	    LEFT JOIN FETCH u.reportingManager
    	    WHERE u.reportingManager.id = :managerId
    	      AND u.active = true
    	""")
    	List<User> findActiveTeamMembers(@Param("managerId") Long managerId);

    @Query("SELECT COUNT(u) FROM User u WHERE u.active = true")
    long countActiveUsers();
}
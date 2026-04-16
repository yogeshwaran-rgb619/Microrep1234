package com.workload.monitor.service;

import com.workload.monitor.dto.request.CreateUserRequest;
import com.workload.monitor.dto.request.UpdateConfigRequest;
import com.workload.monitor.dto.request.UpdateUserRequest;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.ConfigResponse;
import com.workload.monitor.dto.response.LoginLogResponse;
import com.workload.monitor.dto.response.SystemHealthResponse;
import com.workload.monitor.dto.response.UserResponse;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;
import java.util.List;

public interface AdminService {
    UserResponse createUser(CreateUserRequest request);
    UserResponse updateUser(Long id, UpdateUserRequest request);
    UserResponse toggleUserStatus(Long id, boolean active);
    UserResponse assignManager(Long userId, Long managerId);
    void resetUserPassword(Long userId);
    List<UserResponse> getAllUsers(String roleFilter, Boolean activeFilter);
    UserResponse getUserById(Long id);
    Page<LoginLogResponse> getLoginLogs(int page, int size, String status, String email,
                                        LocalDateTime startDate, LocalDateTime endDate);
    List<ConfigResponse> getAllConfig();
    ConfigResponse updateConfig(String key, UpdateConfigRequest request);
    SystemHealthResponse getSystemHealth();
    List<BurnoutResponse> getAllBurnoutResults();
}

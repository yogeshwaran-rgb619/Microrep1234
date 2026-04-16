package com.workload.monitor.service;

import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.dto.response.WorkloadEntryResponse;

import java.time.LocalDate;
import java.util.List;

public interface EmployeeService {
    WorkloadEntryResponse submitWorkload(WorkloadEntryRequest request, String email);
    List<WorkloadEntryResponse> getWorkloadHistory(String email, LocalDate start, LocalDate end);
    BurnoutResponse getBurnout(String email);
    UserResponse getProfile(String email);
}

package com.workload.monitor.service;

import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.BurnoutDistributionResponse;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.HeatMapResponse;
import com.workload.monitor.dto.response.TeamAnalyticsResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.dto.response.WorkloadEntryResponse;

import java.util.List;

public interface ManagerService {
    List<UserResponse> getTeamMembers(String managerEmail);
    List<WorkloadEntryResponse> getTeamMemberWorkload(Long employeeId, String managerEmail);
    BurnoutResponse getTeamMemberBurnout(Long employeeId, String managerEmail);
    List<TeamAnalyticsResponse> getWeeklyAnalytics(String managerEmail);
    List<TeamAnalyticsResponse> getMonthlyAnalytics(String managerEmail);
    List<HeatMapResponse> getHeatMap(String managerEmail);
    BurnoutDistributionResponse getBurnoutDistribution(String managerEmail);
    WorkloadEntryResponse submitManagerWorkload(WorkloadEntryRequest request, String email);
}

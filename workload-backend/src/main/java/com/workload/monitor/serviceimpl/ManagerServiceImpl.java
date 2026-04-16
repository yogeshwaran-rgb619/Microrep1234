package com.workload.monitor.serviceImpl;

import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.BurnoutDistributionResponse;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.HeatMapResponse;
import com.workload.monitor.dto.response.TeamAnalyticsResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.dto.response.WorkloadEntryResponse;
import com.workload.monitor.entity.BurnoutResult;
import com.workload.monitor.entity.User;
import com.workload.monitor.entity.WorkloadEntry;
import com.workload.monitor.exception.AccessDeniedException;
import com.workload.monitor.exception.ResourceNotFoundException;
import com.workload.monitor.repository.BurnoutResultRepository;
import com.workload.monitor.repository.UserRepository;
import com.workload.monitor.repository.WorkloadEntryRepository;
import com.workload.monitor.service.EmployeeService;
import com.workload.monitor.service.ManagerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ManagerServiceImpl implements ManagerService {

    private final UserRepository userRepository;
    private final WorkloadEntryRepository workloadEntryRepository;
    private final BurnoutResultRepository burnoutResultRepository;
    private final EmployeeService employeeService;

    public ManagerServiceImpl(UserRepository userRepository,
                              WorkloadEntryRepository workloadEntryRepository,
                              BurnoutResultRepository burnoutResultRepository,
                              EmployeeService employeeService) {
        this.userRepository = userRepository;
        this.workloadEntryRepository = workloadEntryRepository;
        this.burnoutResultRepository = burnoutResultRepository;
        this.employeeService = employeeService;
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getTeamMembers(String managerEmail) {
        User manager = getUser(managerEmail);
        return userRepository.findActiveTeamMembers(manager.getId()).stream()
                .map(this::mapUser)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkloadEntryResponse> getTeamMemberWorkload(Long employeeId, String managerEmail) {
        User manager = getUser(managerEmail);
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        checkTeam(employee, manager);
        return workloadEntryRepository.findByUserIdAndDateRange(employeeId, LocalDate.now().minusMonths(1), LocalDate.now())
                .stream()
                .map(this::mapEntry)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BurnoutResponse getTeamMemberBurnout(Long employeeId, String managerEmail) {
        User manager = getUser(managerEmail);
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        checkTeam(employee, manager);
        return burnoutResultRepository.findTopByUserIdOrderByCalculatedAtDesc(employeeId)
                .map(result -> mapBurnout(result, employee))
                .orElseGet(() -> emptyBurnout(employee));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TeamAnalyticsResponse> getWeeklyAnalytics(String managerEmail) {
        User manager = getUser(managerEmail);
        return buildAnalytics(workloadEntryRepository.findTeamEntriesByDateRange(manager.getId(), LocalDate.now().minusDays(7), LocalDate.now()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TeamAnalyticsResponse> getMonthlyAnalytics(String managerEmail) {
        User manager = getUser(managerEmail);
        return buildAnalytics(workloadEntryRepository.findTeamEntriesByDateRange(manager.getId(), LocalDate.now().minusMonths(1), LocalDate.now()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<HeatMapResponse> getHeatMap(String managerEmail) {
        User manager = getUser(managerEmail);
        return workloadEntryRepository.findTeamEntriesByDateRange(manager.getId(), LocalDate.now().minusMonths(1), LocalDate.now())
                .stream()
                .filter(entry -> entry.getStressLevel() != null)
                .map(entry -> new HeatMapResponse(entry.getUser().getFullName(), entry.getEntryDate(), entry.getStressLevel()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BurnoutDistributionResponse getBurnoutDistribution(String managerEmail) {
        User manager = getUser(managerEmail);
        List<User> team = userRepository.findActiveTeamMembers(manager.getId());
        long low = 0;
        long medium = 0;
        long high = 0;

        for (User member : team) {
            String level = burnoutResultRepository.findTopByUserIdOrderByCalculatedAtDesc(member.getId())
                    .map(BurnoutResult::getBurnoutLevel)
                    .orElse("LOW");
            if ("HIGH".equalsIgnoreCase(level)) {
                high++;
            } else if ("MEDIUM".equalsIgnoreCase(level)) {
                medium++;
            } else {
                low++;
            }
        }

        return new BurnoutDistributionResponse(low, medium, high, team.size());
    }

    @Override
    @Transactional
    public WorkloadEntryResponse submitManagerWorkload(WorkloadEntryRequest request, String email) {
        return employeeService.submitWorkload(request, email);
    }

    private List<TeamAnalyticsResponse> buildAnalytics(List<WorkloadEntry> entries) {
        Map<LocalDate, List<WorkloadEntry>> grouped = entries.stream()
                .collect(Collectors.groupingBy(WorkloadEntry::getEntryDate));

        return grouped.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> {
                    double averageHours = entry.getValue().stream()
                            .filter(w -> w.getWorkingHours() != null)
                            .mapToDouble(w -> w.getWorkingHours().doubleValue())
                            .average()
                            .orElse(0.0);
                    double averageStress = entry.getValue().stream()
                            .filter(w -> w.getStressLevel() != null)
                            .mapToInt(WorkloadEntry::getStressLevel)
                            .average()
                            .orElse(0.0);
                    return new TeamAnalyticsResponse(entry.getKey(), averageHours, averageStress, entry.getValue().size());
                })
                .collect(Collectors.toList());
    }

    private void checkTeam(User employee, User manager) {
        if (employee.getReportingManager() == null || !employee.getReportingManager().getId().equals(manager.getId())) {
            throw new AccessDeniedException("Employee is not in your team");
        }
    }

    private User getUser(String email) {
        return userRepository.findByEmailWithDetails(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private UserResponse mapUser(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole() != null ? user.getRole().getName() : null);
        response.setActive(user.isActive());
        if (user.getReportingManager() != null) {
            response.setReportingManagerName(user.getReportingManager().getFullName());
        }
        return response;
    }

    private WorkloadEntryResponse mapEntry(WorkloadEntry entry) {
        WorkloadEntryResponse response = new WorkloadEntryResponse();
        response.setId(entry.getId());
        response.setUserId(entry.getUser() != null ? entry.getUser().getId() : null);
        response.setUsername(entry.getUser() != null ? entry.getUser().getUsername() : null);
        response.setEntryDate(entry.getEntryDate());
        response.setWorkingHours(entry.getWorkingHours());
        response.setStressLevel(entry.getStressLevel());
        response.setTaskCategory(entry.getTaskCategory());
        response.setWorkIntensity(entry.getWorkIntensity());
        response.setCreatedAt(entry.getCreatedAt());
        return response;
    }

    private BurnoutResponse mapBurnout(BurnoutResult result, User user) {
        BurnoutResponse response = new BurnoutResponse();
        response.setUserId(user.getId());
        response.setFullName(user.getFullName());
        response.setBurnoutLevel(result.getBurnoutLevel());
        response.setReason(result.getReason());
        response.setCalculatedAt(result.getCalculatedAt());
        response.setPeriodStart(result.getPeriodStart());
        response.setPeriodEnd(result.getPeriodEnd());
        return response;
    }

    private BurnoutResponse emptyBurnout(User user) {
        BurnoutResponse response = new BurnoutResponse();
        response.setUserId(user.getId());
        response.setFullName(user.getFullName());
        response.setBurnoutLevel("LOW");
        response.setReason("No data available.");
        return response;
    }
}

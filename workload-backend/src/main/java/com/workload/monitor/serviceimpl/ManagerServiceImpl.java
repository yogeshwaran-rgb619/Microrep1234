package com.workload.monitor.serviceimpl;
import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.*;
import com.workload.monitor.entity.*;
import com.workload.monitor.exception.AccessDeniedException;
import com.workload.monitor.exception.ResourceNotFoundException;
import com.workload.monitor.repository.*;
import com.workload.monitor.service.EmployeeService;
import com.workload.monitor.service.ManagerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ManagerServiceImpl implements ManagerService {
    private final UserRepository userRepository;
    private final WorkloadEntryRepository workloadEntryRepository;
    private final BurnoutResultRepository burnoutResultRepository;
    private final EmployeeService employeeService;

    public ManagerServiceImpl(UserRepository userRepository, WorkloadEntryRepository workloadEntryRepository,
                              BurnoutResultRepository burnoutResultRepository, EmployeeService employeeService) {
        this.userRepository = userRepository; this.workloadEntryRepository = workloadEntryRepository;
        this.burnoutResultRepository = burnoutResultRepository; this.employeeService = employeeService;
    }

    
    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getTeamMembers(String managerEmail) {
        User mgr = getUser(managerEmail);
        return userRepository.findActiveTeamMembers(mgr.getId()).stream().map(this::mapUser).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkloadEntryResponse> getTeamMemberWorkload(Long employeeId, String managerEmail) {
        User mgr = getUser(managerEmail);
        User emp = userRepository.findById(employeeId).orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        checkTeam(emp, mgr);
        return workloadEntryRepository.findByUserIdAndDateRange(employeeId, LocalDate.now().minusMonths(1), LocalDate.now())
                .stream().map(this::mapEntry).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BurnoutResponse getTeamMemberBurnout(Long employeeId, String managerEmail) {
        User mgr = getUser(managerEmail);
        User emp = userRepository.findById(employeeId).orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        checkTeam(emp, mgr);
        return burnoutResultRepository.findTopByUserIdOrderByCalculatedAtDesc(employeeId)
                .map(r -> mapBurnout(r, emp)).orElseGet(() -> emptyBurnout(emp));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TeamAnalyticsResponse> getWeeklyAnalytics(String managerEmail) {
        User mgr = getUser(managerEmail);
        return buildAnalytics(workloadEntryRepository.findTeamEntriesByDateRange(mgr.getId(), LocalDate.now().minusDays(7), LocalDate.now()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TeamAnalyticsResponse> getMonthlyAnalytics(String managerEmail) {
        User mgr = getUser(managerEmail);
        return buildAnalytics(workloadEntryRepository.findTeamEntriesByDateRange(mgr.getId(), LocalDate.now().minusMonths(1), LocalDate.now()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<HeatMapResponse> getHeatMap(String managerEmail) {
        User mgr = getUser(managerEmail);
        return workloadEntryRepository.findTeamEntriesByDateRange(mgr.getId(), LocalDate.now().minusMonths(1), LocalDate.now())
                .stream().filter(e -> e.getStressLevel() != null)
                .map(e -> new HeatMapResponse(e.getUser().getFullName(), e.getEntryDate(), e.getStressLevel()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BurnoutDistributionResponse getBurnoutDistribution(String managerEmail) {
        User mgr = getUser(managerEmail);
        List<User> team = userRepository.findActiveTeamMembers(mgr.getId());
        long low = 0, medium = 0, high = 0;
        for (User m : team) {
            String lvl = burnoutResultRepository.findTopByUserIdOrderByCalculatedAtDesc(m.getId())
                    .map(BurnoutResult::getBurnoutLevel).orElse("LOW");
            if ("HIGH".equals(lvl)) high++; else if ("MEDIUM".equals(lvl)) medium++; else low++;
        }
        return new BurnoutDistributionResponse(low, medium, high, team.size());
    }

    @Override
    @Transactional
    public WorkloadEntryResponse submitManagerWorkload(WorkloadEntryRequest request, String email) {
        return employeeService.submitWorkload(request, email);
    }

    private List<TeamAnalyticsResponse> buildAnalytics(List<WorkloadEntry> entries) {
        Map<LocalDate, List<WorkloadEntry>> byDate = entries.stream().collect(Collectors.groupingBy(WorkloadEntry::getEntryDate));
        return byDate.entrySet().stream().sorted(Map.Entry.comparingByKey()).map(e -> {
            double avgH = e.getValue().stream().filter(w -> w.getWorkingHours() != null)
                    .mapToDouble(w -> w.getWorkingHours().doubleValue()).average().orElse(0);
            double avgS = e.getValue().stream().filter(w -> w.getStressLevel() != null)
                    .mapToInt(WorkloadEntry::getStressLevel).average().orElse(0);
            return new TeamAnalyticsResponse(e.getKey(), avgH, avgS, e.getValue().size());
        }).collect(Collectors.toList());
    }

    private void checkTeam(User emp, User mgr) {
        if (emp.getReportingManager() == null || !emp.getReportingManager().getId().equals(mgr.getId()))
            throw new AccessDeniedException("Employee is not in your team");
    }

    @Transactional(readOnly = true)
    private User getUser(String email) {
        return userRepository.findByEmailWithDetails(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private UserResponse mapUser(User u) {
        UserResponse r = new UserResponse();
        r.setId(u.getId()); r.setUsername(u.getUsername()); r.setEmail(u.getEmail());
        r.setFullName(u.getFullName()); r.setRole(u.getRole().getName()); r.setActive(u.isActive());
        if (u.getReportingManager() != null) r.setReportingManagerName(u.getReportingManager().getFullName()); return r;
    }

    private WorkloadEntryResponse mapEntry(WorkloadEntry e) {
        WorkloadEntryResponse r = new WorkloadEntryResponse();
        r.setId(e.getId()); r.setUserId(e.getUser().getId()); r.setUsername(e.getUser().getUsername());
        r.setEntryDate(e.getEntryDate()); r.setWorkingHours(e.getWorkingHours());
        r.setStressLevel(e.getStressLevel()); r.setTaskCategory(e.getTaskCategory());
        r.setWorkIntensity(e.getWorkIntensity()); r.setCreatedAt(e.getCreatedAt()); return r;
    }

    private BurnoutResponse mapBurnout(BurnoutResult r, User u) {
        BurnoutResponse resp = new BurnoutResponse();
        resp.setUserId(u.getId()); resp.setFullName(u.getFullName());
        resp.setBurnoutLevel(r.getBurnoutLevel()); resp.setReason(r.getReason());
        resp.setCalculatedAt(r.getCalculatedAt()); resp.setPeriodStart(r.getPeriodStart());
        resp.setPeriodEnd(r.getPeriodEnd()); return resp;
    }

    private BurnoutResponse emptyBurnout(User u) {
        BurnoutResponse r = new BurnoutResponse(); r.setUserId(u.getId()); r.setFullName(u.getFullName());
        r.setBurnoutLevel("LOW"); r.setReason("No data available."); return r;
    }
}

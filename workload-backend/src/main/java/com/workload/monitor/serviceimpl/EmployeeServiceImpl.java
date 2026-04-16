package com.workload.monitor.serviceImpl;

import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.dto.response.WorkloadEntryResponse;
import com.workload.monitor.entity.BurnoutResult;
import com.workload.monitor.entity.User;
import com.workload.monitor.entity.WorkloadEntry;
import com.workload.monitor.exception.ResourceNotFoundException;
import com.workload.monitor.repository.BurnoutResultRepository;
import com.workload.monitor.repository.UserRepository;
import com.workload.monitor.repository.WorkloadEntryRepository;
import com.workload.monitor.service.EmployeeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmployeeServiceImpl implements EmployeeService {

    private final UserRepository userRepository;
    private final WorkloadEntryRepository workloadEntryRepository;
    private final BurnoutResultRepository burnoutResultRepository;

    public EmployeeServiceImpl(UserRepository userRepository,
                               WorkloadEntryRepository workloadEntryRepository,
                               BurnoutResultRepository burnoutResultRepository) {
        this.userRepository = userRepository;
        this.workloadEntryRepository = workloadEntryRepository;
        this.burnoutResultRepository = burnoutResultRepository;
    }

    @Override
    @Transactional
    public WorkloadEntryResponse submitWorkload(WorkloadEntryRequest request, String email) {
        User user = userRepository.findByEmailWithDetails(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        WorkloadEntry entry = new WorkloadEntry();
        entry.setUser(user);
        entry.setEntryDate(request.getEntryDate() != null ? request.getEntryDate() : LocalDate.now());
        entry.setWorkingHours(request.getWorkingHours());
        entry.setStressLevel(request.getStressLevel());
        entry.setTaskCategory(request.getTaskCategory());
        entry.setWorkIntensity(request.getWorkIntensity());

        WorkloadEntry saved = workloadEntryRepository.save(entry);
        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkloadEntryResponse> getWorkloadHistory(String email, LocalDate start, LocalDate end) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        LocalDate effectiveEnd = end != null ? end : LocalDate.now();
        LocalDate effectiveStart = start != null ? start : effectiveEnd.minusMonths(1);

        return workloadEntryRepository.findByUserIdAndDateRange(user.getId(), effectiveStart, effectiveEnd)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BurnoutResponse getBurnout(String email) {
        User user = userRepository.findByEmailWithDetails(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        return burnoutResultRepository.findTopByUserIdOrderByCalculatedAtDesc(user.getId())
                .map(this::mapToBurnoutResponse)
                .orElseGet(() -> {
                    BurnoutResponse response = new BurnoutResponse();
                    response.setUserId(user.getId());
                    response.setFullName(user.getFullName());
                    response.setBurnoutLevel("LOW");
                    response.setReason("No burnout calculation available yet.");
                    return response;
                });
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        User user = userRepository.findByEmailWithDetails(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setUsername(user.getUsername());
        response.setRole(user.getRole() != null ? user.getRole().getName() : null);
        response.setActive(user.isActive());
        if (user.getReportingManager() != null) {
            response.setReportingManagerName(user.getReportingManager().getFullName());
        }
        return response;
    }

    private WorkloadEntryResponse mapToResponse(WorkloadEntry entry) {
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

    private BurnoutResponse mapToBurnoutResponse(BurnoutResult result) {
        BurnoutResponse response = new BurnoutResponse();
        response.setUserId(result.getUser() != null ? result.getUser().getId() : null);
        response.setFullName(result.getUser() != null ? result.getUser().getFullName() : null);
        response.setBurnoutLevel(result.getBurnoutLevel());
        response.setReason(result.getReason());
        response.setCalculatedAt(result.getCalculatedAt());
        response.setPeriodStart(result.getPeriodStart());
        response.setPeriodEnd(result.getPeriodEnd());
        return response;
    }
}

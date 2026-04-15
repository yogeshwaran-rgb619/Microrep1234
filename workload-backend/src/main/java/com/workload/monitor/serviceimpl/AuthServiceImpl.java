 package com.workload.monitor.serviceimpl;
 
import com.workload.monitor.dto.request.ChangePasswordRequest;
import com.workload.monitor.dto.request.LoginRequest;
import com.workload.monitor.dto.request.ResetPasswordRequest;
import com.workload.monitor.dto.response.AuthResponse;
import com.workload.monitor.entity.LoginLog;
import com.workload.monitor.entity.User;
import com.workload.monitor.exception.BadRequestException;
import com.workload.monitor.exception.ResourceNotFoundException;
import com.workload.monitor.repository.LoginLogRepository;
import com.workload.monitor.repository.UserRepository;
import com.workload.monitor.security.JwtTokenProvider;
import com.workload.monitor.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
@Service
public class AuthServiceImpl implements AuthService {
 
    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);
 
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final LoginLogRepository loginLogRepository;
    private final PasswordEncoder passwordEncoder;
 
    public AuthServiceImpl(AuthenticationManager authenticationManager,
                           JwtTokenProvider jwtTokenProvider,
                           UserRepository userRepository,
                           LoginLogRepository loginLogRepository,
                           PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.userRepository = userRepository;
        this.loginLogRepository = loginLogRepository;
        this.passwordEncoder = passwordEncoder;
    }
 
    @Override
    @Transactional
    public AuthResponse login(LoginRequest request, HttpServletRequest httpRequest) {
        LoginLog loginLog = new LoginLog();
        loginLog.setEmail(request.getEmail());
        loginLog.setIpAddress(httpRequest.getRemoteAddr());
 
        try {
            Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.getEmail(),
                    request.getPassword()
                )
            );
 
            SecurityContextHolder.getContext().setAuthentication(auth);
 
            User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
 
            loginLog.setUser(user);
            loginLog.setStatus("SUCCESS");
            loginLogRepository.save(loginLog);
 
            String token = jwtTokenProvider.generateToken(
                user.getEmail(),
                user.getRole().getName()
            );
 
            log.info("Login success: {} from {}", user.getEmail(), httpRequest.getRemoteAddr());
 
            return new AuthResponse(
                token,
                user.getRole().getName(),
                user.getFullName(),
                user.getEmail(),
                user.isFirstLogin()
            );
 
        } catch (Exception e) {
            loginLog.setStatus("FAILURE");
            loginLogRepository.save(loginLog);
            log.warn("Login failed for {}: {}", request.getEmail(), e.getMessage());
            throw new BadRequestException("Invalid email or password");
        }
    }
 
    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request, String email) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }
 
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
 
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setFirstLogin(false);
        userRepository.save(user);
 
        log.info("Password reset for {}", email);
    }
 
    @Override
    @Transactional
    public void changePassword(ResetPasswordRequest request, String email) {
        resetPassword(request, email);
    }
 
    @Override
    @Transactional
    public void changePasswordByEmail(ChangePasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new ResourceNotFoundException(
                "User not found: " + request.getEmail()
            ));
 
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
 
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match");
        }
 
        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new BadRequestException("New password must be different from current password");
        }
 
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setFirstLogin(false);
        userRepository.save(user);
 
        log.info("Password changed successfully for {}", request.getEmail());
    }
}
 
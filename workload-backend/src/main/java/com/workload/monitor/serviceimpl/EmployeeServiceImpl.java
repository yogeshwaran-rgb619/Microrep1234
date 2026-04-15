package com.workload.monitor.serviceimpl;
import com.workload.monitor.service.EmailService;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmployeeServiceImpl implements EmailService {
    private static final Logger log = LoggerFactory.getLogger(EmployeeServiceImpl.class);
    private final JavaMailSender mailSender;
    public EmployeeServiceImpl(JavaMailSender mailSender) { this.mailSender = mailSender; }

    @Override
    public void sendWelcomeEmail(String to, String username, String tempPassword) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper h = new MimeMessageHelper(msg, true, "UTF-8");
            h.setTo(to);
            h.setSubject("Welcome to Workload Monitor — Your Credentials");
            h.setText("<div style=\'font-family:Arial,sans-serif;max-width:600px;margin:auto;\'>"
                + "<div style=\'background:#27235C;padding:24px;\'><h2 style=\'color:#fff;margin:0;\'>Welcome to Workload Monitor</h2></div>"
                + "<div style=\'padding:32px;background:#fafafa;\'>"
                + "<p>Your account has been created. Use the credentials below to log in:</p>"
                + "<table style=\'border-collapse:collapse;width:100%;\'>"
                + "<tr><td style=\'padding:10px;border:1px solid #ddd;font-weight:bold;\'>Username</td><td style=\'padding:10px;border:1px solid #ddd;\'>" + username + "</td></tr>"
                + "<tr><td style=\'padding:10px;border:1px solid #ddd;font-weight:bold;\'>Temporary Password</td><td style=\'padding:10px;border:1px solid #ddd;font-family:monospace;\'>" + tempPassword + "</td></tr>"
                + "</table>"
                + "<p style=\'color:#E01950;font-weight:bold;\'>You must change your password on first login.</p>"
                + "<p>Login at: <a href=\'http://localhost:5174\'>http://localhost:5174</a></p>"
                + "</div></div>", true);
            mailSender.send(msg);
            log.info("Welcome email sent to {}", to);
        } catch (Exception e) { log.error("Failed to send welcome email to {}: {}", to, e.getMessage()); }
    }

    @Override
    public void sendPasswordResetConfirmation(String to, String fullName) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper h = new MimeMessageHelper(msg, true, "UTF-8");
            h.setTo(to);
            h.setSubject("Password Reset Successful — Workload Monitor");
            h.setText("<div style=\'font-family:Arial,sans-serif;max-width:600px;\'>"
                + "<div style=\'background:#27235C;padding:24px;\'><h2 style=\'color:#fff;\'>Password Reset Confirmed</h2></div>"
                + "<div style=\'padding:32px;\'><p>Hi <strong>" + fullName + "</strong>, your password was successfully reset.</p>"
                + "<p style=\'color:#E01950;\'>If you did not request this, contact your administrator immediately.</p>"
                + "</div></div>", true);
            mailSender.send(msg);
            log.info("Reset confirmation sent to {}", to);
        } catch (Exception e) { log.error("Failed to send reset confirmation: {}", e.getMessage()); }
    }
}

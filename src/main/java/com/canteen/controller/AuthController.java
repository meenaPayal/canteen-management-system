package com.canteen.controller;

import com.canteen.dto.JwtResponse;
import com.canteen.dto.OtpRequest;
import com.canteen.dto.OtpVerifyRequest;
import com.canteen.entity.Role;
import com.canteen.entity.User;
import com.canteen.repository.UserRepository;
import com.canteen.security.JwtUtils;
import com.canteen.service.OtpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    UserRepository userRepository;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    OtpService otpService;

    @Autowired
    UserDetailsService userDetailsService;

    @PostMapping("/request-otp")
    public ResponseEntity<?> requestOtp(@Valid @RequestBody OtpRequest request) {
        otpService.generateAndSendOtp(request.getMobileNumber());
        return ResponseEntity.ok("OTP sent to " + request.getMobileNumber());
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@Valid @RequestBody OtpVerifyRequest request) {
        boolean isValid = otpService.verifyOtp(request.getMobileNumber(), request.getOtp());
        
        if (!isValid) {
            return ResponseEntity.badRequest().body("Invalid or expired OTP!");
        }

        // If user doesn't exist, create a customer account
        User user = userRepository.findByMobileNumber(request.getMobileNumber()).orElseGet(() -> {
            User newUser = User.builder()
                    .name("User_" + request.getMobileNumber())
                    .mobileNumber(request.getMobileNumber())
                    .role(Role.CUSTOMER)
                    .build();
            return userRepository.save(newUser);
        });

        // Generate Authentication manually since we use OTP not passwords
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getMobileNumber());
        UsernamePasswordAuthenticationToken authentication = 
            new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = jwtUtils.generateJwtToken(authentication);
        
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());

        return ResponseEntity.ok(new JwtResponse(jwt, 
                                                 user.getId(), 
                                                 user.getName(), 
                                                 user.getMobileNumber(), 
                                                 roles));
    }
}

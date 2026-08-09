package com.canteen.service;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class OtpService {

    // Simple in-memory cache for OTPs: MobileNumber -> OTP
    // Note: In production, use Redis or DB with expiration
    private final Map<String, String> otpStorage = new HashMap<>();

    public String generateAndSendOtp(String mobileNumber) {
        String otp = String.format("%06d", new Random().nextInt(999999));
        otpStorage.put(mobileNumber, otp);

        // Mocking SMS sending:
        System.out.println("==================================================");
        System.out.println("MOCK SMS SENT TO: " + mobileNumber);
        System.out.println("YOUR Canteen Login OTP IS: " + otp);
        System.out.println("==================================================");

        return otp;
    }

    public boolean verifyOtp(String mobileNumber, String otp) {
        if (otpStorage.containsKey(mobileNumber)) {
            if (otpStorage.get(mobileNumber).equals(otp)) {
                otpStorage.remove(mobileNumber); // OTP used successfully
                return true;
            }
        }
        return false;
    }
}

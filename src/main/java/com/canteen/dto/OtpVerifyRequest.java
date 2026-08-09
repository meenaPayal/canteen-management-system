package com.canteen.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class OtpVerifyRequest {
    @NotBlank
    private String mobileNumber;

    @NotBlank
    private String otp;
}

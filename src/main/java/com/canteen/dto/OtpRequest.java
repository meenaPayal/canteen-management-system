package com.canteen.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class OtpRequest {
    @NotBlank
    private String mobileNumber;
}

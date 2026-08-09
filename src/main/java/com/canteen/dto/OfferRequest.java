package com.canteen.dto;

import com.canteen.entity.OfferType;
import lombok.Data;

@Data
public class OfferRequest {
    private String name;
    private OfferType offerType;
    private Long targetMenuItemId;
    private Double discountValue;
    private Boolean isActive;
}

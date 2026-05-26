package com.safeguard.dto;

import lombok.Data;

@Data
public class AlertRequest {
    private Double latitude;
    private Double longitude;
    private String message;
}

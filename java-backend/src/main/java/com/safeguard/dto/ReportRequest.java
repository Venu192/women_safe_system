package com.safeguard.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReportRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Incident type is required")
    private String incidentType;

    private Double latitude;
    private Double longitude;
    private String address;
}

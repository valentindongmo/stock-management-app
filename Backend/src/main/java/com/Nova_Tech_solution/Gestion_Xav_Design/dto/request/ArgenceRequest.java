package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ArgenceRequest {
    @NotBlank private String nom;
    @NotBlank private String adresse;
    @NotBlank private String ville;
}

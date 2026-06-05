package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FournisseurRequest {
    @NotBlank private String raisonSociale;
    @NotBlank private String contact;
    @NotBlank private String adresse;
}

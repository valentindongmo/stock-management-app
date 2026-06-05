package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ClientRequest {
    @NotBlank private String nom;
    private String type;
    private String adresse;
    private String tel;
    private String email;
    private Long utilisateurId;
}

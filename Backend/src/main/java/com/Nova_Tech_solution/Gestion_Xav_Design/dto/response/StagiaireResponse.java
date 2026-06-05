package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class StagiaireResponse {
    private Long      id;
    private String    ecole;
    private String    niveau;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private Long      roleId;
    private String    roleNom;
    private Long      departementId;
    private String    departementNom;
}

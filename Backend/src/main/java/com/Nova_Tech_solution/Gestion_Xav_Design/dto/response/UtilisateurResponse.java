package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UtilisateurResponse {
    private Long id;
    private String nom;
    private String prenom;
    private String tel;
    private String email;
    private String roleNom;
}

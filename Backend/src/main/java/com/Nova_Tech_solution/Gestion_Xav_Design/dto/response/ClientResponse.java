package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ClientResponse {
    private Long id;
    private String nom;
    private String type;
    private String adresse;
    private String tel;
    private String email;
    private Long utilisateurId;
    private String utilisateurNom;
}

package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class FournisseurResponse {
    private Long id;
    private String raisonSociale;
    private String contact;
    private String adresse;
}

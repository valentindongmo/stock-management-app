package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class LigneFactureResponse {
    private Long id;
    private Long produitId;
    private String produitType;
    private Integer quantite;
    private BigDecimal prixUnitaire;
    private BigDecimal montant;
}

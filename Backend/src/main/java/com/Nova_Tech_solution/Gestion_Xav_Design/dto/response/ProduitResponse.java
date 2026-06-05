package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class ProduitResponse {
    private Long id;
    private String type;
    private String format;
    private String grammage;
    private BigDecimal prixUnitaire;
    private Integer quantiteStock;
    private Long categorieId;
    private String categorieLibelle;
    private Long fournisseurId;
    private String fournisseurRaisonSociale;
    private Long agenceId;
    private String agenceNom;
}

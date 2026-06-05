package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class VenteAnneeResponse {
    private Integer annee;
    private Long nbProduitsVendus;
    private Long nbFactures;
    private BigDecimal montantTotal;
}

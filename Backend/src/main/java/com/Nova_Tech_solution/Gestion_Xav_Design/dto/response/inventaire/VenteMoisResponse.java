package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class VenteMoisResponse {
    private Integer annee;
    private Integer mois;
    private String nomMois;
    private Long nbProduitsVendus;
    private BigDecimal montantTotal;
}

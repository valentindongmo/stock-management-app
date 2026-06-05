package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class VenteSemaineResponse {
    private Integer annee;
    private Integer semaine;
    private LocalDate debutSemaine;
    private Long nbProduitsVendus;
    private BigDecimal montantTotal;
}

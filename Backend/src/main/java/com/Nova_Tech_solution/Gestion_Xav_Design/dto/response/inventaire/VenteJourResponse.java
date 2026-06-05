package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class VenteJourResponse {
    private LocalDate date;
    private Long nbProduitsVendus;
    private Long nbFactures;
    private BigDecimal montantTotal;
}

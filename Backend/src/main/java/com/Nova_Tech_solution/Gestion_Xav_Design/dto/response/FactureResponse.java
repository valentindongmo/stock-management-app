package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture.StatutFacture;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class FactureResponse {
    private Long id;
    private String numero;
    private LocalDate date;
    private StatutFacture statut;
    private BigDecimal montant;
    private String modePaiement;
    private Long clientId;
    private String clientNom;
    private List<LigneFactureResponse> lignes;
}

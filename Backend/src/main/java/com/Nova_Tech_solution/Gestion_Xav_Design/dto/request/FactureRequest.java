package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class FactureRequest {
    @NotNull private Long clientId;
    private String modePaiement;
    @NotNull private List<LigneFactureRequest> lignes;

    @Data
    public static class LigneFactureRequest {
        @NotNull private Long    produitId;
        @NotNull private Integer quantite;
        /** Prix de vente appliqué — doit être >= prix fixe du produit. Null = utiliser le prix fixe. */
        private BigDecimal prixUnitaireCustom;
    }
}

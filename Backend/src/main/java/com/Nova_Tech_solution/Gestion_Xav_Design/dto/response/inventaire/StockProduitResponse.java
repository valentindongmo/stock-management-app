package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class StockProduitResponse {
    private Long        produitId;
    private String      produitType;
    private String      format;
    private String      grammage;
    private BigDecimal  prixUnitaire;

    private Integer     stockActuel;     // quantiteStock actuel
    private long        stockInitial;    // total ENTREE mouvements
    private long        quantiteVendue;  // total SORTIE mouvements
    private BigDecimal  montantVentes;   // CA généré par ce produit (factures PAYEE)

    private List<MouvementStockResponse> mouvements;
}

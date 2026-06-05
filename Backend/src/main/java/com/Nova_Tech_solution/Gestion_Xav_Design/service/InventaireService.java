package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.InventaireResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.StockProduitResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.VenteAnneeResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.VenteJourResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.VenteMoisResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.VenteSemaineResponse;

import java.time.LocalDate;
import java.util.List;

public interface InventaireService {
    InventaireResponse getInventaireComplet();
    List<VenteJourResponse> getVentesParJour();
    List<VenteJourResponse> getVentesParJourPeriode(LocalDate debut, LocalDate fin);
    List<VenteSemaineResponse> getVentesParSemaine();
    List<VenteMoisResponse> getVentesParMois();
    List<VenteAnneeResponse> getVentesParAnnee();
    List<StockProduitResponse> getStockParProduit();
    List<MouvementStockResponse> getMouvementsProduit(Long produitId, LocalDate debut, LocalDate fin);
}

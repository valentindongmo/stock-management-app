package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.*;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.InventaireService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/inventaire")
@RequiredArgsConstructor
public class InventaireController {

    private final InventaireService inventaireService;

    /** Retourne toutes les statistiques de ventes (jour + semaine + mois + année) */
    @GetMapping
    public ResponseEntity<ApiResponse<InventaireResponse>> getInventaireComplet() {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getInventaireComplet(), "Inventaire des ventes récupéré"));
    }

    /** Ventes agrégées par jour — tous les jours historiques */
    @GetMapping("/jour")
    public ResponseEntity<ApiResponse<List<VenteJourResponse>>> parJour() {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getVentesParJour(), "Ventes par jour récupérées"));
    }

    /**
     * Ventes par jour sur une période donnée
     * Ex: GET /api/inventaire/jour/periode?debut=2026-01-01&fin=2026-06-30
     */
    @GetMapping("/jour/periode")
    public ResponseEntity<ApiResponse<List<VenteJourResponse>>> parJourPeriode(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getVentesParJourPeriode(debut, fin),
                        "Ventes par jour sur la période récupérées"));
    }

    /** Ventes agrégées par semaine */
    @GetMapping("/semaine")
    public ResponseEntity<ApiResponse<List<VenteSemaineResponse>>> parSemaine() {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getVentesParSemaine(), "Ventes par semaine récupérées"));
    }

    /** Ventes agrégées par mois */
    @GetMapping("/mois")
    public ResponseEntity<ApiResponse<List<VenteMoisResponse>>> parMois() {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getVentesParMois(), "Ventes par mois récupérées"));
    }

    /** Ventes agrégées par année */
    @GetMapping("/annee")
    public ResponseEntity<ApiResponse<List<VenteAnneeResponse>>> parAnnee() {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getVentesParAnnee(), "Ventes par année récupérées"));
    }

    /** Stock par produit : initial, vendu, restant, revenus */
    @GetMapping("/stock")
    public ResponseEntity<ApiResponse<List<StockProduitResponse>>> stockParProduit() {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getStockParProduit(), "Stock par produit récupéré"));
    }

    /** Historique des mouvements d'un produit (avec filtre date optionnel) */
    @GetMapping("/stock/{produitId}/mouvements")
    public ResponseEntity<ApiResponse<List<MouvementStockResponse>>> mouvementsProduit(
            @PathVariable Long produitId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        return ResponseEntity.ok(
                ApiResponse.success(inventaireService.getMouvementsProduit(produitId, debut, fin),
                        "Mouvements récupérés"));
    }
}

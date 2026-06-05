package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ProduitRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ProduitResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.ProduitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/produits")
@RequiredArgsConstructor
public class ProduitController {

    private final ProduitService produitService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProduitResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(produitService.findAll(), "Produits récupérés"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProduitResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(produitService.findById(id), "Produit récupéré"));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ProduitResponse>>> search(@RequestParam String type) {
        return ResponseEntity.ok(ApiResponse.success(produitService.search(type), "Résultats de recherche"));
    }

    @GetMapping("/stock-faible")
    public ResponseEntity<ApiResponse<List<ProduitResponse>>> stockFaible(
            @RequestParam(defaultValue = "5") Integer seuil) {
        return ResponseEntity.ok(ApiResponse.success(produitService.findStockFaible(seuil), "Produits en stock faible"));
    }

    @GetMapping("/categorie/{categorieId}")
    public ResponseEntity<ApiResponse<List<ProduitResponse>>> findByCategorie(@PathVariable Long categorieId) {
        return ResponseEntity.ok(ApiResponse.success(produitService.findByCategorie(categorieId), "Produits récupérés"));
    }

    @GetMapping("/fournisseur/{fournisseurId}")
    public ResponseEntity<ApiResponse<List<ProduitResponse>>> findByFournisseur(@PathVariable Long fournisseurId) {
        return ResponseEntity.ok(ApiResponse.success(produitService.findByFournisseur(fournisseurId), "Produits récupérés"));
    }

    @GetMapping("/agence/{agenceId}")
    public ResponseEntity<ApiResponse<List<ProduitResponse>>> findByAgence(@PathVariable Long agenceId) {
        return ResponseEntity.ok(ApiResponse.success(produitService.findByAgence(agenceId), "Produits récupérés"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProduitResponse>> create(@Valid @RequestBody ProduitRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(produitService.create(request), "Produit créé"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProduitResponse>> update(
            @PathVariable Long id, @Valid @RequestBody ProduitRequest request) {
        return ResponseEntity.ok(ApiResponse.success(produitService.update(id, request), "Produit mis à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        produitService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Produit supprimé"));
    }
}

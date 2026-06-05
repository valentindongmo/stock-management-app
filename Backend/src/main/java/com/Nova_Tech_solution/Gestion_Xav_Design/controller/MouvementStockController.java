package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.MouvementStockRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock.TypeMouvement;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.MouvementStockService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mouvements-stock")
@RequiredArgsConstructor
public class MouvementStockController {

    private final MouvementStockService mouvementStockService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<MouvementStockResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(mouvementStockService.findAll(), "Mouvements récupérés"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MouvementStockResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(mouvementStockService.findById(id), "Mouvement récupéré"));
    }

    @GetMapping("/produit/{produitId}")
    public ResponseEntity<ApiResponse<List<MouvementStockResponse>>> findByProduit(@PathVariable Long produitId) {
        return ResponseEntity.ok(ApiResponse.success(mouvementStockService.findByProduit(produitId), "Mouvements récupérés"));
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<ApiResponse<List<MouvementStockResponse>>> findByType(@PathVariable TypeMouvement type) {
        return ResponseEntity.ok(ApiResponse.success(mouvementStockService.findByType(type), "Mouvements récupérés"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MouvementStockResponse>> create(@Valid @RequestBody MouvementStockRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(mouvementStockService.create(request), "Mouvement enregistré"));
    }
}

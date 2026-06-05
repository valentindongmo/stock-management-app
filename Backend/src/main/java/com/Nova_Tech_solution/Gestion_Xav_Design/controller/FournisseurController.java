package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.FournisseurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FournisseurResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.FournisseurService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fournisseurs")
@RequiredArgsConstructor
public class FournisseurController {

    private final FournisseurService fournisseurService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<FournisseurResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(fournisseurService.findAll(), "Fournisseurs récupérés"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FournisseurResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(fournisseurService.findById(id), "Fournisseur récupéré"));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<FournisseurResponse>>> search(@RequestParam String raisonSociale) {
        return ResponseEntity.ok(ApiResponse.success(fournisseurService.search(raisonSociale), "Résultats de recherche"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FournisseurResponse>> create(@Valid @RequestBody FournisseurRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(fournisseurService.create(request), "Fournisseur créé"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FournisseurResponse>> update(
            @PathVariable Long id, @Valid @RequestBody FournisseurRequest request) {
        return ResponseEntity.ok(ApiResponse.success(fournisseurService.update(id, request), "Fournisseur mis à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        fournisseurService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Fournisseur supprimé"));
    }
}

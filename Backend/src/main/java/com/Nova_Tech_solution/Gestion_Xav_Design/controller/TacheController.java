package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.TacheRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.TacheResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.TacheService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/taches")
@RequiredArgsConstructor
public class TacheController {

    private final TacheService tacheService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<TacheResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(tacheService.findAll(), "Tâches récupérées"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TacheResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tacheService.findById(id), "Tâche récupérée"));
    }

    @GetMapping("/en-cours")
    public ResponseEntity<ApiResponse<List<TacheResponse>>> findEnCours() {
        return ResponseEntity.ok(ApiResponse.success(tacheService.findEnCours(), "Tâches en cours récupérées"));
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<ApiResponse<List<TacheResponse>>> findByUtilisateur(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(ApiResponse.success(tacheService.findByUtilisateur(utilisateurId), "Tâches récupérées"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TacheResponse>> create(@Valid @RequestBody TacheRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(tacheService.create(request), "Tâche créée"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TacheResponse>> update(
            @PathVariable Long id, @Valid @RequestBody TacheRequest request) {
        return ResponseEntity.ok(ApiResponse.success(tacheService.update(id, request), "Tâche mise à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        tacheService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Tâche supprimée"));
    }
}

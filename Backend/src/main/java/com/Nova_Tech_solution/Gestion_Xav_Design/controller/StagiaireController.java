package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.StagiaireRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.StagiaireResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.StagiaireService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stagiaires")
@RequiredArgsConstructor
public class StagiaireController {

    private final StagiaireService stagiaireService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<StagiaireResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(stagiaireService.findAll(), "Stagiaires récupérés"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StagiaireResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(stagiaireService.findById(id), "Stagiaire récupéré"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<StagiaireResponse>> create(@Valid @RequestBody StagiaireRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(stagiaireService.create(request), "Stagiaire créé"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<StagiaireResponse>> update(
            @PathVariable Long id, @Valid @RequestBody StagiaireRequest request) {
        return ResponseEntity.ok(ApiResponse.success(stagiaireService.update(id, request), "Stagiaire mis à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        stagiaireService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Stagiaire supprimé"));
    }
}

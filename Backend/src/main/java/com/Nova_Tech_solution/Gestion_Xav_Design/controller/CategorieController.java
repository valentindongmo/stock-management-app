package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.CategorieRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.CategorieResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.CategorieService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategorieController {

    private final CategorieService categorieService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategorieResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(categorieService.findAll(), "Catégories récupérées"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CategorieResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(categorieService.findById(id), "Catégorie récupérée"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CategorieResponse>> create(@Valid @RequestBody CategorieRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(categorieService.create(request), "Catégorie créée"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategorieResponse>> update(
            @PathVariable Long id, @Valid @RequestBody CategorieRequest request) {
        return ResponseEntity.ok(ApiResponse.success(categorieService.update(id, request), "Catégorie mise à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        categorieService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Catégorie supprimée"));
    }
}

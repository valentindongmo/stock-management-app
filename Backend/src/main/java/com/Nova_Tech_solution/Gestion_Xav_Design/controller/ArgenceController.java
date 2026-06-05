package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ArgenceRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ArgenceResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.ArgenceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agences")
@RequiredArgsConstructor
public class ArgenceController {

    private final ArgenceService argenceService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ArgenceResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(argenceService.findAll(), "Agences récupérées"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ArgenceResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(argenceService.findById(id), "Agence récupérée"));
    }

    @GetMapping("/ville/{ville}")
    public ResponseEntity<ApiResponse<List<ArgenceResponse>>> findByVille(@PathVariable String ville) {
        return ResponseEntity.ok(ApiResponse.success(argenceService.findByVille(ville), "Agences récupérées"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ArgenceResponse>> create(@Valid @RequestBody ArgenceRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(argenceService.create(request), "Agence créée"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ArgenceResponse>> update(
            @PathVariable Long id, @Valid @RequestBody ArgenceRequest request) {
        return ResponseEntity.ok(ApiResponse.success(argenceService.update(id, request), "Agence mise à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        argenceService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Agence supprimée"));
    }
}

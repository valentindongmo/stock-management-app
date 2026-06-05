package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.UtilisateurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.UtilisateurResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.UtilisateurService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<UtilisateurResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(utilisateurService.findAll(), "Utilisateurs récupérés"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UtilisateurResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(utilisateurService.findById(id), "Utilisateur récupéré"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<UtilisateurResponse>> create(@Valid @RequestBody UtilisateurRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(utilisateurService.create(request), "Utilisateur créé"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UtilisateurResponse>> update(
            @PathVariable Long id, @Valid @RequestBody UtilisateurRequest request) {
        return ResponseEntity.ok(ApiResponse.success(utilisateurService.update(id, request), "Utilisateur mis à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        utilisateurService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Utilisateur supprimé"));
    }
}

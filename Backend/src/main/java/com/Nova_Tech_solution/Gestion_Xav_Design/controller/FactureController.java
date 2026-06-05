package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.FactureRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FactureResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture.StatutFacture;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.FactureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/factures")
@RequiredArgsConstructor
public class FactureController {

    private final FactureService factureService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<FactureResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(factureService.findAll(), "Factures récupérées"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FactureResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(factureService.findById(id), "Facture récupérée"));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<ApiResponse<List<FactureResponse>>> findByClient(@PathVariable Long clientId) {
        return ResponseEntity.ok(ApiResponse.success(factureService.findByClient(clientId), "Factures récupérées"));
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<ApiResponse<List<FactureResponse>>> findByStatut(@PathVariable StatutFacture statut) {
        return ResponseEntity.ok(ApiResponse.success(factureService.findByStatut(statut), "Factures récupérées"));
    }

    @GetMapping("/periode")
    public ResponseEntity<ApiResponse<List<FactureResponse>>> findByPeriode(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        return ResponseEntity.ok(ApiResponse.success(factureService.findByPeriode(debut, fin), "Factures récupérées"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FactureResponse>> create(@Valid @RequestBody FactureRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(factureService.create(request), "Facture créée"));
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<ApiResponse<FactureResponse>> updateStatut(
            @PathVariable Long id, @RequestParam StatutFacture statut) {
        return ResponseEntity.ok(ApiResponse.success(factureService.updateStatut(id, statut), "Statut mis à jour"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FactureResponse>> update(
            @PathVariable Long id, @Valid @RequestBody FactureRequest request) {
        return ResponseEntity.ok(ApiResponse.success(factureService.update(id, request), "Facture mise à jour"));
    }

    @PostMapping("/{id}/imprimer")
    public ResponseEntity<ApiResponse<FactureResponse>> imprimer(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                factureService.confirmerImpression(id), "Sortie stock confirmée"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        factureService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Facture supprimée"));
    }
}

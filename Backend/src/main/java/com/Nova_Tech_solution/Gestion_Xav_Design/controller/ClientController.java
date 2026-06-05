package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ClientRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ClientResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ClientResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(clientService.findAll(), "Clients récupérés"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ClientResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(clientService.findById(id), "Client récupéré"));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ClientResponse>>> search(@RequestParam String nom) {
        return ResponseEntity.ok(ApiResponse.success(clientService.search(nom), "Résultats de recherche"));
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<ApiResponse<List<ClientResponse>>> findByUtilisateur(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(ApiResponse.success(clientService.findByUtilisateur(utilisateurId), "Clients récupérés"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ClientResponse>> create(@Valid @RequestBody ClientRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(clientService.create(request), "Client créé"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ClientResponse>> update(
            @PathVariable Long id, @Valid @RequestBody ClientRequest request) {
        return ResponseEntity.ok(ApiResponse.success(clientService.update(id, request), "Client mis à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        clientService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Client supprimé"));
    }
}

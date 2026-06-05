package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.DepartementRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.DepartementResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.DepartementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departements")
@RequiredArgsConstructor
public class DepartementController {

    private final DepartementService departementService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<DepartementResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.success(departementService.findAll(), "Départements récupérés"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DepartementResponse>> findById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(departementService.findById(id), "Département récupéré"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DepartementResponse>> create(@Valid @RequestBody DepartementRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.success(departementService.create(request), "Département créé"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DepartementResponse>> update(@PathVariable Long id, @Valid @RequestBody DepartementRequest request) {
        return ResponseEntity.ok(ApiResponse.success(departementService.update(id, request), "Département mis à jour"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        departementService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Département supprimé"));
    }
}

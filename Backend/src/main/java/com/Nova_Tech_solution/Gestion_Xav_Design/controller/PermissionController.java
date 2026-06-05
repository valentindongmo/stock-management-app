package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.PermissionRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.PermissionResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    @GetMapping("/utilisateur/{id}")
    public ResponseEntity<ApiResponse<List<PermissionResponse>>> getByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                permissionService.getByUtilisateur(id), "Permissions récupérées"));
    }

    @PutMapping("/utilisateur/{id}")
    public ResponseEntity<ApiResponse<List<PermissionResponse>>> saveAll(
            @PathVariable Long id, @RequestBody PermissionRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                permissionService.saveAll(id, request), "Permissions enregistrées"));
    }
}

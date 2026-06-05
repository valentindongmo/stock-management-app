package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.AuthRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.UtilisateurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.AuthResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.PermissionResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Role;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Utilisateur;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.PermissionRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.RoleRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.UtilisateurRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.security.JwtUtil;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UtilisateurRepository utilisateurRepository;
    private final RoleRepository        roleRepository;
    private final PermissionRepository  permissionRepository;
    private final PasswordEncoder       passwordEncoder;
    private final JwtUtil               jwtUtil;

    @Override
    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        Utilisateur utilisateur = utilisateurRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", request.getEmail()));

        String token = jwtUtil.generateToken(utilisateur);

        List<PermissionResponse> permissions = permissionRepository
                .findByUtilisateurId(utilisateur.getId()).stream()
                .map(p -> PermissionResponse.builder()
                        .page(p.getPage()).peutVoir(p.isPeutVoir())
                        .peutCreer(p.isPeutCreer()).peutModifier(p.isPeutModifier())
                        .peutSupprimer(p.isPeutSupprimer()).build())
                .collect(Collectors.toList());

        return AuthResponse.builder()
                .token(token).type("Bearer")
                .id(utilisateur.getId()).nom(utilisateur.getNom())
                .prenom(utilisateur.getPrenom()).email(utilisateur.getEmail())
                .role(utilisateur.getRole().getNom())
                .permissions(permissions)
                .build();
    }

    @Override
    public AuthResponse register(UtilisateurRequest request) {
        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Un utilisateur avec cet email existe déjà");
        }

        Role role = request.getRoleId() != null
                ? roleRepository.findById(request.getRoleId())
                        .orElseThrow(() -> new ResourceNotFoundException("Role", "id", request.getRoleId()))
                : roleRepository.findByNom("USER")
                        .orElseThrow(() -> new ResourceNotFoundException("Role", "nom", "USER"));

        Utilisateur utilisateur = Utilisateur.builder()
                .nom(request.getNom())
                .prenom(request.getPrenom())
                .tel(request.getTel())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        utilisateur = utilisateurRepository.save(utilisateur);
        String token = jwtUtil.generateToken(utilisateur);

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .id(utilisateur.getId())
                .nom(utilisateur.getNom())
                .prenom(utilisateur.getPrenom())
                .email(utilisateur.getEmail())
                .role(utilisateur.getRole().getNom())
                .build();
    }
}

package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ClientRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ClientResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.ClientMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Client;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Utilisateur;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.ClientRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.UtilisateurRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.ClientService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ClientMapper clientMapper;

    @Override
    public List<ClientResponse> findAll() {
        return clientRepository.findAll().stream()
                .map(clientMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ClientResponse findById(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", id));
        return clientMapper.toResponse(client);
    }

    @Override
    public ClientResponse create(ClientRequest request) {
        Client client = clientMapper.toEntity(request);
        if (request.getUtilisateurId() != null) {
            Utilisateur utilisateur = utilisateurRepository.findById(request.getUtilisateurId())
                    .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "id", request.getUtilisateurId()));
            client.setUtilisateur(utilisateur);
        }
        return clientMapper.toResponse(clientRepository.save(client));
    }

    @Override
    public ClientResponse update(Long id, ClientRequest request) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", id));
        clientMapper.updateEntity(client, request);
        if (request.getUtilisateurId() != null) {
            Utilisateur utilisateur = utilisateurRepository.findById(request.getUtilisateurId())
                    .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "id", request.getUtilisateurId()));
            client.setUtilisateur(utilisateur);
        }
        return clientMapper.toResponse(clientRepository.save(client));
    }

    @Override
    public void delete(Long id) {
        if (!clientRepository.existsById(id)) {
            throw new ResourceNotFoundException("Client", "id", id);
        }
        clientRepository.deleteById(id);
    }

    @Override
    public List<ClientResponse> search(String nom) {
        return clientRepository.findByNomContainingIgnoreCase(nom).stream()
                .map(clientMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ClientResponse> findByUtilisateur(Long utilisateurId) {
        return clientRepository.findByUtilisateurId(utilisateurId).stream()
                .map(clientMapper::toResponse)
                .collect(Collectors.toList());
    }
}

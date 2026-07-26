package com.company.inventory.service.impl;

import com.company.inventory.dto.StoreDTO;
import com.company.inventory.entity.Store;
import com.company.inventory.repository.StoreRepository;
import com.company.inventory.service.StoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StoreServiceImpl implements StoreService {

    private final StoreRepository storeRepository;

    @Override
    public StoreDTO createStore(StoreDTO storeDTO) {
        Store store = mapToEntity(storeDTO);
        Store saved = storeRepository.save(store);
        return mapToDTO(saved);
    }

    @Override
    public StoreDTO getStoreById(Long id) {
        Store store = storeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Store not found with id: " + id));
        return mapToDTO(store);
    }

    @Override
    public List<StoreDTO> getAllStores() {
        return storeRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<StoreDTO> getAllStoresPaginated(int page, int size, Sort sort, String name) {
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Store> storePage;
        if (name != null && !name.isBlank()) {
            storePage = storeRepository.findByNameContainingIgnoreCase(name, pageable);
        } else {
            storePage = storeRepository.findAll(pageable);
        }
        return storePage.map(this::mapToDTO);
    }

    @Override
    public StoreDTO updateStore(Long id, StoreDTO storeDTO) {
        Store existing = storeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Store not found with id: " + id));
        existing.setName(storeDTO.getName());
        existing.setAddress(storeDTO.getAddress());
        existing.setCity(storeDTO.getCity());
        existing.setPhone(storeDTO.getPhone());
        existing.setEmail(storeDTO.getEmail());
        Store saved = storeRepository.save(existing);
        return mapToDTO(saved);
    }

    @Override
    public void deleteStore(Long id) {
        storeRepository.deleteById(id);
    }

    private StoreDTO mapToDTO(Store store) {
        return new StoreDTO(store.getId(), store.getName(), store.getAddress(), store.getCity(), store.getPhone(), store.getEmail());
    }

    private Store mapToEntity(StoreDTO dto) {
        Store store = new Store();
        store.setName(dto.getName());
        store.setAddress(dto.getAddress());
        store.setCity(dto.getCity());
        store.setPhone(dto.getPhone());
        store.setEmail(dto.getEmail());
        return store;
    }
}

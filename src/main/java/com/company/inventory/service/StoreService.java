package com.company.inventory.service;

import com.company.inventory.dto.StoreDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface StoreService {

    StoreDTO createStore(StoreDTO storeDTO);

    StoreDTO getStoreById(Long id);

    List<StoreDTO> getAllStores();

    Page<StoreDTO> getAllStoresPaginated(int page, int size, Sort sort, String name);

    StoreDTO updateStore(Long id, StoreDTO storeDTO);

    void deleteStore(Long id);
}

package com.company.inventory.service;

import com.company.inventory.dto.InventoryDTO;

import java.util.List;

public interface InventoryService {

    void deductInventory(Long storeId, Long productId, int quantity);

    List<InventoryDTO> getInventoryByStore(Long storeId);
}

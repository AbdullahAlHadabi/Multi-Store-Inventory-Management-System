package com.company.inventory.service.impl;

import com.company.inventory.dto.InventoryDTO;
import com.company.inventory.entity.Inventory;
import com.company.inventory.entity.InventoryTransaction;
import com.company.inventory.exception.InsufficientStockException;
import com.company.inventory.repository.InventoryRepository;
import com.company.inventory.repository.InventoryTransactionRepository;
import com.company.inventory.service.InventoryService;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository transactionRepository;

    @Override
    @Transactional
    public void deductInventory(Long storeId, Long productId, int quantity) {
        Inventory inventory = inventoryRepository.findByStoreIdAndProductId(storeId, productId)
                .orElseThrow(() -> new InsufficientStockException(
                        "No inventory found for product " + productId + " in store " + storeId));

        if (inventory.getQuantity() < quantity) {
            throw new InsufficientStockException(
                    "Insufficient stock for product " + productId + " in store " + storeId
                            + ". Available: " + inventory.getQuantity() + ", Requested: " + quantity);
        }

        inventory.setQuantity(inventory.getQuantity() - quantity);
        inventoryRepository.save(inventory);

        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setStore(inventory.getStore());
        transaction.setProduct(inventory.getProduct());
        transaction.setInventory(inventory);
        transaction.setQuantityChange(-quantity);
        transaction.setNote("Deducted by order");
        transactionRepository.save(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InventoryDTO> getInventoryByStore(Long storeId) {
        return inventoryRepository.findByStoreId(storeId).stream()
                .map(inv -> new InventoryDTO(
                        inv.getId(),
                        inv.getStore().getId(),
                        inv.getProduct().getId(),
                        inv.getStore().getName(),
                        inv.getProduct().getName(),
                        inv.getQuantity()))
                .collect(Collectors.toList());
    }
}

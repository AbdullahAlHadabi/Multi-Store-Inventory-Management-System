package com.company.inventory.service.impl;

import com.company.inventory.dto.InventoryTransferDTO;
import com.company.inventory.entity.Inventory;
import com.company.inventory.entity.InventoryTransaction;
import com.company.inventory.entity.Product;
import com.company.inventory.entity.Store;
import com.company.inventory.exception.InsufficientStockException;
import com.company.inventory.repository.InventoryRepository;
import com.company.inventory.repository.InventoryTransactionRepository;
import com.company.inventory.repository.ProductRepository;
import com.company.inventory.repository.StoreRepository;
import com.company.inventory.service.InventoryTransferService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class InventoryTransferServiceImpl implements InventoryTransferService {

    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public void transferInventory(InventoryTransferDTO dto) {
        Store fromStore = storeRepository.findById(dto.getFromStoreId())
                .orElseThrow(() -> new RuntimeException("Source store not found"));
        Store toStore = storeRepository.findById(dto.getToStoreId())
                .orElseThrow(() -> new RuntimeException("Destination store not found"));
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (dto.getFromStoreId().equals(dto.getToStoreId())) {
            throw new RuntimeException("Cannot transfer inventory to the same store");
        }

        Inventory sourceInventory = inventoryRepository.findByStoreIdAndProductId(dto.getFromStoreId(), dto.getProductId())
                .orElseThrow(() -> new InsufficientStockException("No inventory found in source store"));

        if (sourceInventory.getQuantity() < dto.getQuantity()) {
            throw new InsufficientStockException(
                    "Insufficient stock in source store. Available: " + sourceInventory.getQuantity() + ", Requested: " + dto.getQuantity());
        }

        sourceInventory.setQuantity(sourceInventory.getQuantity() - dto.getQuantity());
        inventoryRepository.save(sourceInventory);

        Inventory destInventory = inventoryRepository.findByStoreIdAndProductId(dto.getToStoreId(), dto.getProductId())
                .orElse(new Inventory(null, toStore, product, 0));
        destInventory.setQuantity(destInventory.getQuantity() + dto.getQuantity());
        inventoryRepository.save(destInventory);

        String note = dto.getNote() != null ? dto.getNote() : "Transfer between stores";

        InventoryTransaction outTx = new InventoryTransaction();
        outTx.setStore(fromStore);
        outTx.setProduct(product);
        outTx.setInventory(sourceInventory);
        outTx.setQuantityChange(-dto.getQuantity());
        outTx.setNote(note + " (OUT to " + toStore.getName() + ")");
        transactionRepository.save(outTx);

        InventoryTransaction inTx = new InventoryTransaction();
        inTx.setStore(toStore);
        inTx.setProduct(product);
        inTx.setInventory(destInventory);
        inTx.setQuantityChange(dto.getQuantity());
        inTx.setNote(note + " (IN from " + fromStore.getName() + ")");
        transactionRepository.save(inTx);
    }
}

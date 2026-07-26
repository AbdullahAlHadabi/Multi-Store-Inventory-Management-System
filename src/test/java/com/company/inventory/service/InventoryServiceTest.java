package com.company.inventory.service;

import com.company.inventory.entity.*;
import com.company.inventory.exception.InsufficientStockException;
import com.company.inventory.repository.InventoryRepository;
import com.company.inventory.repository.InventoryTransactionRepository;
import com.company.inventory.service.impl.InventoryServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock private InventoryRepository inventoryRepository;
    @Mock private InventoryTransactionRepository transactionRepository;

    @InjectMocks
    private InventoryServiceImpl inventoryService;

    private Store store;
    private Product product;
    private Inventory inventory;

    @BeforeEach
    void setUp() {
        store = new Store();
        store.setId(1L);
        store.setName("Main Store");

        product = new Product();
        product.setId(1L);
        product.setName("Widget");

        inventory = new Inventory();
        inventory.setId(1L);
        inventory.setStore(store);
        inventory.setProduct(product);
        inventory.setQuantity(50);
    }

    @Test
    void deductInventory_shouldReduceQuantity() {
        when(inventoryRepository.findByStoreIdAndProductId(1L, 1L))
                .thenReturn(Optional.of(inventory));

        inventoryService.deductInventory(1L, 1L, 10);

        assertEquals(40, inventory.getQuantity());
        verify(inventoryRepository, times(1)).save(inventory);
        verify(transactionRepository, times(1)).save(any(InventoryTransaction.class));
    }

    @Test
    void deductInventory_shouldThrowWhenNotFound() {
        when(inventoryRepository.findByStoreIdAndProductId(1L, 999L))
                .thenReturn(Optional.empty());

        assertThrows(InsufficientStockException.class,
                () -> inventoryService.deductInventory(1L, 999L, 10));
    }

    @Test
    void deductInventory_shouldThrowWhenInsufficientStock() {
        when(inventoryRepository.findByStoreIdAndProductId(1L, 1L))
                .thenReturn(Optional.of(inventory));

        assertThrows(InsufficientStockException.class,
                () -> inventoryService.deductInventory(1L, 1L, 100));
    }

    @Test
    void deductInventory_shouldNotChangeQuantityOnFailure() {
        when(inventoryRepository.findByStoreIdAndProductId(1L, 1L))
                .thenReturn(Optional.of(inventory));

        try {
            inventoryService.deductInventory(1L, 1L, 100);
        } catch (InsufficientStockException e) {
            // expected
        }

        assertEquals(50, inventory.getQuantity());
        verify(inventoryRepository, never()).save(any());
    }
}

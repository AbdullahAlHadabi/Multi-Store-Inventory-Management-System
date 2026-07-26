package com.company.inventory.repository;

import com.company.inventory.entity.Inventory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    Optional<Inventory> findByStoreIdAndProductId(Long storeId, Long productId);

    List<Inventory> findByStoreId(Long storeId);

    Page<Inventory> findByStoreId(Long storeId, Pageable pageable);

    @Query("SELECT i FROM Inventory i WHERE i.quantity <= :threshold")
    List<Inventory> findLowStock(@Param("threshold") int threshold);

    @Query("SELECT i FROM Inventory i WHERE i.store.id = :storeId AND i.quantity <= :threshold")
    List<Inventory> findLowStockByStore(@Param("storeId") Long storeId, @Param("threshold") int threshold);
}

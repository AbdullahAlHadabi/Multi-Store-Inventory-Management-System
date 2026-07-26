package com.company.inventory.repository;

import com.company.inventory.entity.Store;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreRepository extends JpaRepository<Store, Long> {

    Page<Store> findByNameContainingIgnoreCase(String name, Pageable pageable);
}

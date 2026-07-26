package com.company.inventory.controller;

import com.company.inventory.dto.InventoryTransferDTO;
import com.company.inventory.service.InventoryTransferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/inventory/transfer")
@RequiredArgsConstructor
public class InventoryTransferController {

    private final InventoryTransferService transferService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> transfer(@Valid @RequestBody InventoryTransferDTO transferDTO) {
        transferService.transferInventory(transferDTO);
        return ResponseEntity.ok("Inventory transferred successfully");
    }
}

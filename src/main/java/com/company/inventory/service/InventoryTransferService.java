package com.company.inventory.service;

import com.company.inventory.dto.InventoryTransferDTO;

public interface InventoryTransferService {

    void transferInventory(InventoryTransferDTO transferDTO);
}

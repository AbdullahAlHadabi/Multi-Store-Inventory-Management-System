package com.company.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LowStockAlertDTO {

    private Long storeId;
    private String storeName;
    private Long productId;
    private String productName;
    private int currentQuantity;
    private int threshold;
}

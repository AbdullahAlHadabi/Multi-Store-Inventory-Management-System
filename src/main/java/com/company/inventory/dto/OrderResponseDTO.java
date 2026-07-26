package com.company.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponseDTO {

    private Long id;

    private Long customerId;

    private String customerName;

    private Long storeId;

    private String storeName;

    private BigDecimal totalAmount;

    private String status;

    private LocalDateTime orderDate;

    private List<OrderItemResponseDTO> items;
}

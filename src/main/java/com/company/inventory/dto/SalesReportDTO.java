package com.company.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SalesReportDTO {

    private BigDecimal totalRevenue;
    private long totalOrders;
    private List<StoreSales> salesByStore;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StoreSales {
        private Long storeId;
        private String storeName;
        private BigDecimal revenue;
        private long orderCount;
    }
}

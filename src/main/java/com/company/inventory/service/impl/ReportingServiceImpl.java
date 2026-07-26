package com.company.inventory.service.impl;

import com.company.inventory.dto.LowStockAlertDTO;
import com.company.inventory.dto.SalesReportDTO;
import com.company.inventory.entity.Inventory;
import com.company.inventory.entity.Order;
import com.company.inventory.repository.InventoryRepository;
import com.company.inventory.repository.OrderRepository;
import com.company.inventory.service.ReportingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportingServiceImpl implements ReportingService {

    private final OrderRepository orderRepository;
    private final InventoryRepository inventoryRepository;

    @Override
    public SalesReportDTO getSalesReport(LocalDateTime startDate, LocalDateTime endDate) {
        List<Order> orders;
        if (startDate != null && endDate != null) {
            orders = orderRepository.findAllByDateRange(startDate, endDate);
        } else {
            orders = orderRepository.findAll();
        }

        BigDecimal totalRevenue = orders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<Long, List<Order>> ordersByStore = orders.stream()
                .collect(Collectors.groupingBy(o -> o.getStore().getId()));

        List<SalesReportDTO.StoreSales> salesByStore = new ArrayList<>();
        ordersByStore.forEach((storeId, storeOrders) -> {
            BigDecimal storeRevenue = storeOrders.stream()
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            salesByStore.add(new SalesReportDTO.StoreSales(
                    storeId,
                    storeOrders.get(0).getStore().getName(),
                    storeRevenue,
                    storeOrders.size()));
        });

        return new SalesReportDTO(totalRevenue, orders.size(), salesByStore);
    }

    @Override
    public List<LowStockAlertDTO> getLowStockAlerts(int threshold) {
        List<Inventory> lowStock = inventoryRepository.findLowStock(threshold);
        return lowStock.stream().map(inv -> new LowStockAlertDTO(
                inv.getStore().getId(),
                inv.getStore().getName(),
                inv.getProduct().getId(),
                inv.getProduct().getName(),
                inv.getQuantity(),
                threshold
        )).collect(Collectors.toList());
    }
}

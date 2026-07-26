package com.company.inventory.service;

import com.company.inventory.dto.InventoryTransferDTO;
import com.company.inventory.dto.LowStockAlertDTO;
import com.company.inventory.dto.SalesReportDTO;

import java.time.LocalDateTime;
import java.util.List;

public interface ReportingService {

    SalesReportDTO getSalesReport(LocalDateTime startDate, LocalDateTime endDate);

    List<LowStockAlertDTO> getLowStockAlerts(int threshold);
}

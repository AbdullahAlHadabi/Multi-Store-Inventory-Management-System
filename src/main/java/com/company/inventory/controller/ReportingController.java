package com.company.inventory.controller;

import com.company.inventory.dto.LowStockAlertDTO;
import com.company.inventory.dto.SalesReportDTO;
import com.company.inventory.service.ReportingService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class ReportingController {

    private final ReportingService reportingService;

    @GetMapping("/sales")
    public ResponseEntity<SalesReportDTO> getSalesReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(reportingService.getSalesReport(startDate, endDate));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<LowStockAlertDTO>> getLowStockAlerts(
            @RequestParam(defaultValue = "10") int threshold) {
        return ResponseEntity.ok(reportingService.getLowStockAlerts(threshold));
    }
}

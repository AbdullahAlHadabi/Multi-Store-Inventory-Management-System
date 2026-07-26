package com.company.inventory.service;

import com.company.inventory.dto.OrderRequestDTO;
import com.company.inventory.dto.OrderResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface OrderService {

    List<OrderResponseDTO> getAllOrders();

    Page<OrderResponseDTO> getAllOrdersPaginated(int page, int size, Sort sort, Long storeId, Long customerId, String status);

    OrderResponseDTO createOrder(OrderRequestDTO orderRequestDTO);

    OrderResponseDTO getOrderById(Long id);
}

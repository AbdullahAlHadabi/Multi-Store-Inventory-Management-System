package com.company.inventory.service.impl;

import com.company.inventory.dto.OrderRequestDTO;
import com.company.inventory.dto.OrderItemDTO;
import com.company.inventory.dto.OrderItemResponseDTO;
import com.company.inventory.dto.OrderResponseDTO;
import com.company.inventory.entity.*;
import com.company.inventory.repository.*;
import com.company.inventory.service.InventoryService;
import com.company.inventory.service.OrderService;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;
    private final InventoryService inventoryService;

    @Override
    @Transactional
    public OrderResponseDTO createOrder(OrderRequestDTO orderRequestDTO) {
        Customer customer = customerRepository.findById(orderRequestDTO.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + orderRequestDTO.getCustomerId()));

        Store store = storeRepository.findById(orderRequestDTO.getStoreId())
                .orElseThrow(() -> new RuntimeException("Store not found with id: " + orderRequestDTO.getStoreId()));

        BigDecimal totalAmount = BigDecimal.ZERO;

        Order order = new Order();
        order.setCustomer(customer);
        order.setStore(store);
        order.setTotalAmount(BigDecimal.ZERO);
        order.setStatus("PENDING");
        order.setItems(new ArrayList<>());
        Order savedOrder = orderRepository.save(order);

        for (OrderItemDTO itemDTO : orderRequestDTO.getItems()) {
            Product product = productRepository.findById(itemDTO.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found with id: " + itemDTO.getProductId()));

            inventoryService.deductInventory(orderRequestDTO.getStoreId(), itemDTO.getProductId(), itemDTO.getQuantity());

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemDTO.getQuantity());
            orderItem.setPrice(product.getPrice());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setSubtotal(product.getPrice().multiply(BigDecimal.valueOf(itemDTO.getQuantity())));
            savedOrder.getItems().add(orderItem);

            totalAmount = totalAmount.add(orderItem.getSubtotal());
        }

        savedOrder.setTotalAmount(totalAmount);
        orderRepository.save(savedOrder);

        return mapToResponseDTO(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponseDTO> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponseDTO> getAllOrdersPaginated(int page, int size, Sort sort, Long storeId, Long customerId, String status) {
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Order> orderPage;

        if (storeId != null) {
            orderPage = orderRepository.findByStoreId(storeId, pageable);
        } else if (customerId != null) {
            orderPage = orderRepository.findByCustomerId(customerId, pageable);
        } else if (status != null && !status.isBlank()) {
            orderPage = orderRepository.findByStatus(status, pageable);
        } else {
            orderPage = orderRepository.findAll(pageable);
        }

        return orderPage.map(this::mapToResponseDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponseDTO getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        return mapToResponseDTO(order);
    }

    private OrderResponseDTO mapToResponseDTO(Order order) {
        List<OrderItemResponseDTO> items = order.getItems().stream()
                .map(item -> new OrderItemResponseDTO(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()))
                .collect(Collectors.toList());

        return new OrderResponseDTO(
                order.getId(),
                order.getCustomer().getId(),
                order.getCustomer().getName(),
                order.getStore().getId(),
                order.getStore().getName(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getOrderDate(),
                items);
    }
}

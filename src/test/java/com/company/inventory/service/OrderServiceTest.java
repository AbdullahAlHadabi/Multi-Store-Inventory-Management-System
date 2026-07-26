package com.company.inventory.service;

import com.company.inventory.dto.OrderRequestDTO;
import com.company.inventory.dto.OrderItemDTO;
import com.company.inventory.dto.OrderResponseDTO;
import com.company.inventory.entity.*;
import com.company.inventory.exception.InsufficientStockException;
import com.company.inventory.repository.*;
import com.company.inventory.service.impl.OrderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private CustomerRepository customerRepository;
    @Mock private StoreRepository storeRepository;
    @Mock private ProductRepository productRepository;
    @Mock private InventoryService inventoryService;

    @InjectMocks
    private OrderServiceImpl orderService;

    private Customer customer;
    private Store store;
    private Product product;
    private Inventory inventory;

    @BeforeEach
    void setUp() {
        customer = new Customer();
        customer.setId(1L);
        customer.setName("John Doe");
        customer.setFullName("John Doe");
        customer.setPhone("+15550000");

        store = new Store();
        store.setId(1L);
        store.setName("Main Store");

        product = new Product();
        product.setId(1L);
        product.setName("Widget");
        product.setPrice(BigDecimal.valueOf(10.00));

        inventory = new Inventory();
        inventory.setId(1L);
        inventory.setStore(store);
        inventory.setProduct(product);
        inventory.setQuantity(100);
    }

    @Test
    void createOrder_shouldCreateOrderWithCorrectTotal() {
        OrderRequestDTO request = new OrderRequestDTO(1L, 1L,
                List.of(new OrderItemDTO(1L, 3)));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(storeRepository.findById(1L)).thenReturn(Optional.of(store));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(1L);
            o.setOrderDate(LocalDateTime.now());
            o.setItems(new ArrayList<>());
            return o;
        });

        OrderResponseDTO result = orderService.createOrder(request);

        assertNotNull(result);
        assertEquals(BigDecimal.valueOf(30.00), result.getTotalAmount());
        verify(inventoryService, times(1)).deductInventory(1L, 1L, 3);
    }

    @Test
    void createOrder_shouldThrowWhenCustomerNotFound() {
        OrderRequestDTO request = new OrderRequestDTO(999L, 1L,
                List.of(new OrderItemDTO(1L, 1)));

        when(customerRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> orderService.createOrder(request));
    }

    @Test
    void createOrder_shouldRollbackWhenInsufficientStock() {
        OrderRequestDTO request = new OrderRequestDTO(1L, 1L,
                List.of(new OrderItemDTO(1L, 50)));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(storeRepository.findById(1L)).thenReturn(Optional.of(store));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(1L);
            o.setItems(new ArrayList<>());
            return o;
        });
        doThrow(new InsufficientStockException("Not enough stock"))
                .when(inventoryService).deductInventory(1L, 1L, 50);

        assertThrows(InsufficientStockException.class, () -> orderService.createOrder(request));
    }
}

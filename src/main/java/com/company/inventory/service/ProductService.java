package com.company.inventory.service;

import com.company.inventory.dto.InventoryDTO;
import com.company.inventory.dto.ProductDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface ProductService {

    ProductDTO createProduct(ProductDTO productDTO);

    ProductDTO getProductById(Long id);

    List<ProductDTO> getAllProducts();

    Page<ProductDTO> getAllProductsPaginated(int page, int size, Sort sort, String name, String category);

    ProductDTO updateProduct(Long id, ProductDTO productDTO);

    void deleteProduct(Long id);

    void addStock(Long storeId, Long productId, int quantity);
}

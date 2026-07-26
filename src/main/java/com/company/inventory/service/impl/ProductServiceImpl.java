package com.company.inventory.service.impl;

import com.company.inventory.dto.ProductDTO;
import com.company.inventory.entity.Inventory;
import com.company.inventory.entity.InventoryTransaction;
import com.company.inventory.entity.Product;
import com.company.inventory.entity.Store;
import com.company.inventory.repository.InventoryRepository;
import com.company.inventory.repository.InventoryTransactionRepository;
import com.company.inventory.repository.ProductRepository;
import com.company.inventory.repository.StoreRepository;
import com.company.inventory.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final StoreRepository storeRepository;

    @Override
    public ProductDTO createProduct(ProductDTO productDTO) {
        Product product = mapToEntity(productDTO);
        Product saved = productRepository.save(product);
        return mapToDTO(saved);
    }

    @Override
    public ProductDTO getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        return mapToDTO(product);
    }

    @Override
    public List<ProductDTO> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<ProductDTO> getAllProductsPaginated(int page, int size, Sort sort, String name, String category) {
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> productPage;
        if (name != null && !name.isBlank() && category != null && !category.isBlank()) {
            productPage = productRepository.findByNameContainingIgnoreCaseAndCategoryContainingIgnoreCase(name, category, pageable);
        } else if (name != null && !name.isBlank()) {
            productPage = productRepository.findByNameContainingIgnoreCase(name, pageable);
        } else if (category != null && !category.isBlank()) {
            productPage = productRepository.findByCategoryContainingIgnoreCase(category, pageable);
        } else {
            productPage = productRepository.findAll(pageable);
        }
        return productPage.map(this::mapToDTO);
    }

    @Override
    public ProductDTO updateProduct(Long id, ProductDTO productDTO) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        existing.setName(productDTO.getName());
        existing.setDescription(productDTO.getDescription());
        existing.setPrice(productDTO.getPrice());
        existing.setBasePrice(productDTO.getPrice());
        existing.setSku(productDTO.getSku());
        existing.setCategory(productDTO.getCategory());
        Product saved = productRepository.save(existing);
        return mapToDTO(saved);
    }

    @Override
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    @Override
    public void addStock(Long storeId, Long productId, int quantity) {
        Store store = storeRepository.findById(storeId)
                .orElseThrow(() -> new RuntimeException("Store not found with id: " + storeId));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

        Inventory inventory = inventoryRepository.findByStoreIdAndProductId(storeId, productId)
                .orElse(new Inventory(null, store, product, 0));

        inventory.setQuantity(inventory.getQuantity() + quantity);
        inventoryRepository.save(inventory);

        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setStore(store);
        transaction.setProduct(product);
        transaction.setInventory(inventory);
        transaction.setQuantityChange(quantity);
        transaction.setNote("Stock added manually");
        transactionRepository.save(transaction);
    }

    private ProductDTO mapToDTO(Product product) {
        return new ProductDTO(product.getId(), product.getName(), product.getDescription(),
                product.getPrice(), product.getSku(), product.getCategory());
    }

    private Product mapToEntity(ProductDTO dto) {
        Product product = new Product();
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setBasePrice(dto.getPrice());
        product.setSku(dto.getSku());
        product.setCategory(dto.getCategory());
        return product;
    }
}

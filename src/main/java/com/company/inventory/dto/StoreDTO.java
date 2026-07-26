package com.company.inventory.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StoreDTO {

    private Long id;

    @NotBlank(message = "Store name is required")
    private String name;

    private String address;

    private String city;

    @Pattern(regexp = "^(?:\\+968|0)?[279]\\d{7}$", message = "Invalid Omani phone number. Format: 91234567 or +96891234567")
    private String phone;

    @Email(message = "Invalid email address")
    private String email;
}

package com.canteen.controller;

import com.canteen.dto.OfferRequest;
import com.canteen.entity.MenuItem;
import com.canteen.entity.Offer;
import com.canteen.repository.MenuItemRepository;
import com.canteen.repository.OfferRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/offers")
public class OfferController {

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    // Public endpoint to view active offers
    @GetMapping
    public ResponseEntity<List<Offer>> getActiveOffers() {
        return ResponseEntity.ok(offerRepository.findByIsActiveTrue());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Offer>> getAllOffers() {
        return ResponseEntity.ok(offerRepository.findAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Offer> createOffer(@RequestBody OfferRequest request) {
        MenuItem targetItem = null;
        if (request.getTargetMenuItemId() != null) {
            targetItem = menuItemRepository.findById(request.getTargetMenuItemId())
                    .orElseThrow(() -> new RuntimeException("Target menu item not found"));
        }

        Offer offer = Offer.builder()
                .name(request.getName())
                .offerType(request.getOfferType())
                .targetMenuItem(targetItem)
                .discountValue(request.getDiscountValue() != null ? request.getDiscountValue() : 0.0)
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();

        return ResponseEntity.ok(offerRepository.save(offer));
    }

    @PutMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Offer> toggleOffer(@PathVariable Long id) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));
        offer.setIsActive(!offer.getIsActive());
        return ResponseEntity.ok(offerRepository.save(offer));
    }
}

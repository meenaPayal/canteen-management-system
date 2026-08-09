package com.canteen.service;

import com.canteen.dto.OrderRequest;
import com.canteen.entity.MenuItem;
import com.canteen.entity.Order;
import com.canteen.entity.Order.OrderStatus;
import com.canteen.entity.OrderItem;
import com.canteen.entity.Offer;
import com.canteen.entity.OfferType;
import com.canteen.repository.MenuItemRepository;
import com.canteen.repository.OfferRepository;
import com.canteen.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final OfferRepository offerRepository;

    // Simple daily token counter (resets on restart — fine for demo)
    private final AtomicInteger tokenCounter = new AtomicInteger(1);

    @Transactional
    public Order placeOrder(OrderRequest request) {
        // Build order items and calculate total
        Order order = Order.builder()
                .studentName(request.getStudentName())
                .studentMobile(request.getStudentMobile())
                .tokenNumber(generateToken())
                .totalAmount(0.0)
                .build();

        double total = 0.0;
        List<Offer> activeOffers = offerRepository.findByIsActiveTrue();

        for (var itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new RuntimeException("Menu item not found: " + itemReq.getMenuItemId()));

            if (!menuItem.isAvailable()) {
                throw new RuntimeException("Item not available: " + menuItem.getName());
            }

            OrderItem oi = OrderItem.builder()
                    .order(order)
                    .menuItem(menuItem)
                    .quantity(itemReq.getQuantity())
                    .price(menuItem.getPrice())
                    .build();

            order.getOrderItems().add(oi);
            
            double itemTotal = menuItem.getPrice() * itemReq.getQuantity();

            // Apply Offers
            for (Offer offer : activeOffers) {
                if (offer.getTargetMenuItem() != null && offer.getTargetMenuItem().getId().equals(menuItem.getId())) {
                    if (offer.getOfferType() == OfferType.BOGO) {
                        int freeItems = itemReq.getQuantity() / 2;
                        itemTotal -= (freeItems * menuItem.getPrice());
                    } else if (offer.getOfferType() == OfferType.PERCENTAGE_DISCOUNT) {
                        itemTotal -= (itemTotal * (offer.getDiscountValue() / 100.0));
                    } else if (offer.getOfferType() == OfferType.FLAT_DISCOUNT) {
                        itemTotal -= (offer.getDiscountValue() * itemReq.getQuantity());
                    }
                }
            }

            total += Math.max(0, itemTotal);
        }

        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
    }

    public Order getOrderByToken(String token) {
        return orderRepository.findByTokenNumber(token)
                .orElseThrow(() -> new RuntimeException("Order not found with token: " + token));
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Order> getOrdersByMobile(String mobile) {
        return orderRepository.findByStudentMobile(mobile);
    }

    @Transactional
    public Order updateOrderStatus(Long id, String statusStr) {
        Order order = getOrderById(id);
        try {
            OrderStatus newStatus = OrderStatus.valueOf(statusStr.toUpperCase());
            order.setStatus(newStatus);
            return orderRepository.save(order);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status: " + statusStr);
        }
    }

    private String generateToken() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("MMdd"));
        int seq = tokenCounter.getAndIncrement();
        return String.format("CAN-%s-%03d", date, seq);
    }
}

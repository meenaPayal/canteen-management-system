package com.canteen.config;

import com.canteen.entity.MenuItem;
import com.canteen.entity.MenuItem.Category;
import com.canteen.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final MenuItemRepository menuItemRepository;

    @Override
    public void run(String... args) {
        if (menuItemRepository.count() > 0) {
            log.info("Menu already seeded. Skipping.");
            return;
        }

        log.info("Seeding canteen menu items...");

        List<MenuItem> items = List.of(
            // BREAKFAST
            MenuItem.builder().name("Masala Dosa").description("Crispy dosa with spiced potato filling & chutney").price(40.0).category(Category.BREAKFAST).available(true).build(),
            MenuItem.builder().name("Idli Sambar").description("Soft steamed idlis with fresh sambar & coconut chutney").price(30.0).category(Category.BREAKFAST).available(true).build(),
            MenuItem.builder().name("Poha").description("Flattened rice with onions, mustard seeds & peanuts").price(25.0).category(Category.BREAKFAST).available(true).build(),
            MenuItem.builder().name("Bread Omelette").description("Fluffy egg omelette served with toasted bread").price(35.0).category(Category.BREAKFAST).available(true).build(),
            MenuItem.builder().name("Upma").description("Semolina porridge with vegetables & tadka").price(25.0).category(Category.BREAKFAST).available(true).build(),

            // LUNCH
            MenuItem.builder().name("Veg Thali").description("Full thali: 2 sabzis, dal, rice, roti, pickle & salad").price(80.0).category(Category.LUNCH).available(true).build(),
            MenuItem.builder().name("Rajma Chawal").description("Kidney beans curry served with steamed basmati rice").price(60.0).category(Category.LUNCH).available(true).build(),
            MenuItem.builder().name("Paneer Butter Masala + Roti").description("Rich paneer curry with 3 soft rotis").price(90.0).category(Category.LUNCH).available(true).build(),
            MenuItem.builder().name("Egg Biryani").description("Aromatic basmati biryani with boiled eggs & raita").price(70.0).category(Category.LUNCH).available(true).build(),
            MenuItem.builder().name("Chole Bhature").description("Spiced chickpea curry with two fluffy bhaturas").price(65.0).category(Category.LUNCH).available(true).build(),

            // SNACKS
            MenuItem.builder().name("Samosa (2 pcs)").description("Crispy pastry stuffed with spiced potatoes & peas").price(20.0).category(Category.SNACKS).available(true).build(),
            MenuItem.builder().name("Vada Pav").description("Mumbai-style spiced potato patty in a soft bun").price(20.0).category(Category.SNACKS).available(true).build(),
            MenuItem.builder().name("Maggi Noodles").description("Classic two-minute noodles with masala").price(30.0).category(Category.SNACKS).available(true).build(),
            MenuItem.builder().name("Pav Bhaji").description("Spiced vegetable mash with buttered pav").price(50.0).category(Category.SNACKS).available(true).build(),
            MenuItem.builder().name("French Fries").description("Golden crispy fries with ketchup & mayo").price(45.0).category(Category.SNACKS).available(true).build(),

            // BEVERAGES
            MenuItem.builder().name("Masala Chai").description("Hot ginger-cardamom tea").price(10.0).category(Category.BEVERAGES).available(true).build(),
            MenuItem.builder().name("Filter Coffee").description("South Indian decoction coffee with milk").price(15.0).category(Category.BEVERAGES).available(true).build(),
            MenuItem.builder().name("Cold Coffee").description("Chilled blended coffee with ice cream").price(40.0).category(Category.BEVERAGES).available(true).build(),
            MenuItem.builder().name("Fresh Lime Soda").description("Refreshing lime juice with soda, sweet or salted").price(25.0).category(Category.BEVERAGES).available(true).build(),
            MenuItem.builder().name("Mango Lassi").description("Thick chilled yogurt blended with Alphonso mango").price(35.0).category(Category.BEVERAGES).available(true).build()
        );

        menuItemRepository.saveAll(items);
        log.info("Seeded {} menu items successfully!", items.size());
    }
}

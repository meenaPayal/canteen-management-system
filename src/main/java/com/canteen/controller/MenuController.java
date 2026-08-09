package com.canteen.controller;

import com.canteen.entity.MenuItem;
import com.canteen.entity.MenuItem.Category;
import com.canteen.service.MenuService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    // ── Public endpoints ──────────────────────────────────────

    /** Get all available menu items */
    @GetMapping("/api/menu")
    public ResponseEntity<List<MenuItem>> getAllAvailableItems() {
        return ResponseEntity.ok(menuService.getAllAvailableItems());
    }

    /** Get available items filtered by category */
    @GetMapping("/api/menu/category/{category}")
    public ResponseEntity<List<MenuItem>> getByCategory(@PathVariable String category) {
        Category cat = Category.valueOf(category.toUpperCase());
        return ResponseEntity.ok(menuService.getItemsByCategory(cat));
    }

    /** Get single item by ID */
    @GetMapping("/api/menu/{id}")
    public ResponseEntity<MenuItem> getById(@PathVariable Long id) {
        return ResponseEntity.ok(menuService.getItemById(id));
    }

    // ── Admin endpoints ───────────────────────────────────────

    /** Get all menu items including unavailable (admin view) */
    @GetMapping("/api/admin/menu")
    public ResponseEntity<List<MenuItem>> getAllItems() {
        return ResponseEntity.ok(menuService.getAllItems());
    }

    /** Add a new menu item */
    @PostMapping("/api/admin/menu")
    public ResponseEntity<MenuItem> addItem(@RequestBody MenuItem item) {
        return ResponseEntity.ok(menuService.addItem(item));
    }

    /** Update an existing menu item */
    @PutMapping("/api/admin/menu/{id}")
    public ResponseEntity<MenuItem> updateItem(@PathVariable Long id, @RequestBody MenuItem item) {
        return ResponseEntity.ok(menuService.updateItem(id, item));
    }

    /** Delete a menu item */
    @DeleteMapping("/api/admin/menu/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        menuService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    /** Toggle item availability */
    @PatchMapping("/api/admin/menu/{id}/toggle")
    public ResponseEntity<MenuItem> toggleAvailability(@PathVariable Long id) {
        return ResponseEntity.ok(menuService.toggleAvailability(id));
    }
}


package com.example.snapseat.wishlist;

import com.example.snapseat.user.User;
import com.example.snapseat.user.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;
    private final UserRepository userRepository;

    public WishlistController(
            WishlistService wishlistService,
            UserRepository userRepository
    ) {
        this.wishlistService = wishlistService;
        this.userRepository = userRepository;
    }

    private Long getLoggedInUserId(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        return user.getId();
    }

    // ADD EVENT TO WISHLIST
    @PostMapping("/{eventId}")
    public ResponseEntity<WishlistResponse> addToWishlist(
            @PathVariable Long eventId,
            Authentication authentication
    ) {
        Long userId = getLoggedInUserId(authentication);

        WishlistResponse response =
                wishlistService.addToWishlist(userId, eventId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET LOGGED-IN USER'S WISHLIST
    @GetMapping
    public ResponseEntity<List<WishlistResponse>> getWishlist(
            Authentication authentication
    ) {
        Long userId = getLoggedInUserId(authentication);

        return ResponseEntity.ok(
                wishlistService.getWishlist(userId)
        );
    }

    // REMOVE EVENT FROM WISHLIST
    @DeleteMapping("/{eventId}")
    public ResponseEntity<Void> removeFromWishlist(
            @PathVariable Long eventId,
            Authentication authentication
    ) {
        Long userId = getLoggedInUserId(authentication);

        wishlistService.removeFromWishlist(userId, eventId);

        return ResponseEntity.noContent().build();
    }
}

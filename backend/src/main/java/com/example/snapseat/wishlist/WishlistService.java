
package com.example.snapseat.wishlist;

import com.example.snapseat.event.Event;
import com.example.snapseat.event.EventRepository;
import com.example.snapseat.user.User;
import com.example.snapseat.user.UserRepository;
import com.example.snapseat.user.UserRole;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            UserRepository userRepository,
            EventRepository eventRepository
    ) {
        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
    }

    private User getUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                ));

        if (user.getRole() != UserRole.USER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Admins cannot access the wishlist"
            );
        }

        return user;
    }

    @Transactional
    public WishlistResponse addToWishlist(Long userId, Long eventId) {

        User user = getUser(userId);

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Event not found"
                ));

        if (wishlistRepository.existsByUserIdAndEventId(userId, eventId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Event is already in your wishlist"
            );
        }

        Wishlist wishlist = new Wishlist(user, event);
        Wishlist saved = wishlistRepository.save(wishlist);

        return convertToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<WishlistResponse> getWishlist(Long userId) {

        getUser(userId);

        return wishlistRepository
                .findByUserIdOrderByAddedAtDesc(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional
    public void removeFromWishlist(Long userId, Long eventId) {

        getUser(userId);

        Wishlist wishlist = wishlistRepository
                .findByUserIdAndEventId(userId, eventId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Event not found in your wishlist"
                ));

        wishlistRepository.delete(wishlist);
    }

    private WishlistResponse convertToResponse(Wishlist wishlist) {

        Event event = wishlist.getEvent();

        return new WishlistResponse(
                wishlist.getId(),
                event.getId(),
                event.getTitle(),
                event.getDescription(),
                event.getEventDate(),
                event.getVenue(),
                event.getTotalSeats(),
                wishlist.getAddedAt()
        );
    }
}

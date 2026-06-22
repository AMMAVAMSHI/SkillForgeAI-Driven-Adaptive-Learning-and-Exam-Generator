package com.skillforge.service;
import com.skillforge.entity.Notification;
import com.skillforge.entity.User;
import com.skillforge.repository.NotificationRepository;
import com.skillforge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepo;
    private final UserRepository userRepo;

    public List<Notification> getNotifications(Long userId) {
        return notificationRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepo.countByUserIdAndIsReadFalse(userId);
    }

    public void markAllRead(Long userId) {
        List<Notification> notifications = notificationRepo.findByUserIdAndIsReadFalse(userId);
        notifications.forEach(n -> n.setIsRead(true));
        notificationRepo.saveAll(notifications);
    }

    public void createNotification(Long userId, String title, String message) {
        User user = userRepo.findById(userId).orElseThrow();
        Notification n = new Notification();
        n.setUser(user); n.setTitle(title); n.setMessage(message);
        notificationRepo.save(n);
    }
}

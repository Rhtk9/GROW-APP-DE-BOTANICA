package br.cefetmg.grow.service;

import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class PushNotificationService {

    public void enviarParaToken(String deviceToken, String titulo, String corpo) {
        Message message = Message.builder()
                .setToken(deviceToken)
                .setNotification(Notification.builder()
                        .setTitle(titulo)
                        .setBody(corpo)
                        .build())
                .build();

        try {
            String response = FirebaseMessaging.getInstance().send(message);
            log.info("Push enviado com sucesso: {}", response);
        } catch (FirebaseMessagingException e) {
            log.error("Falha ao enviar push para token {}: {}", deviceToken, e.getMessage());
        }
    }
}
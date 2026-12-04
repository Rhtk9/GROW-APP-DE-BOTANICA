package br.cefetmg.grow.config;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.context.annotation.Configuration;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;

import jakarta.annotation.PostConstruct;

@Configuration
public class FirebaseConfig {

    @PostConstruct
    public void initialize() throws IOException {
        if (!FirebaseApp.getApps().isEmpty()) {
            return;
        }

        String credentialsPath = System.getenv("FIREBASE_CREDENTIALS_PATH");
        if (credentialsPath == null || credentialsPath.isBlank()) {
            credentialsPath = "firebase-service-account.json";
        }

        Path path = Path.of(credentialsPath);
        if (!Files.isRegularFile(path)) {
            System.out.println("[Firebase] Credenciais não configuradas; notificações push ficam desativadas neste ambiente.");
            return;
        }

        try (FileInputStream serviceAccount = new FileInputStream(path.toFile())) {
            FirebaseOptions options = FirebaseOptions.builder()
                .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                .build();
            FirebaseApp.initializeApp(options);
        }
    }
}

package com.feedback.feedbackplatform.config;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/**
 * Timestamps are stored as the server's wall-clock time. Sending them with the server's offset
 * stops browsers from reading them as their own local time.
 */
@Configuration
public class TimeJsonConfig {

    @Bean
    Jackson2ObjectMapperBuilderCustomizer timestampsWithOffset() {
        return builder -> builder.serializerByType(LocalDateTime.class, new JsonSerializer<LocalDateTime>() {
            @Override
            public void serialize(LocalDateTime value, JsonGenerator json, SerializerProvider provider)
                    throws IOException {
                json.writeString(value.atZone(ZoneId.systemDefault()).toOffsetDateTime()
                        .format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));
            }
        });
    }
}

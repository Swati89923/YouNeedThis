package com.feedback.feedbackplatform;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/** Super admin, withdrawals, public home data and Razorpay signatures. */
@SpringBootTest(properties = "app.razorpay.webhook-secret=hook-secret")
@AutoConfigureMockMvc
class PlatformFeaturesTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired com.feedback.feedbackplatform.repository.WalletRepository wallets;

    private record Account(String token, String email) {
    }

    private JsonNode send(MockHttpServletRequestBuilder request, String token, String body, int expected)
            throws Exception {
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        if (body != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(body);
        }
        var response = mvc.perform(request).andReturn().getResponse();
        assertEquals(expected, response.getStatus(), response.getContentAsString());
        String text = response.getContentAsString();
        return text.startsWith("{") || text.startsWith("[") ? json.readTree(text) : null;
    }

    private String login(String email, String password, int expected) throws Exception {
        JsonNode body = send(post("/api/v1/auth/login"), null,
                "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}", expected);
        return expected == 200 ? body.get("token").asText() : null;
    }

    private Account register(String role) throws Exception {
        String email = UUID.randomUUID() + "@test.dev";
        send(post("/api/v1/auth/register"), null, "{\"name\":\"T\",\"email\":\"" + email
                + "\",\"password\":\"password123\",\"role\":\"" + role + "\"}", 201);
        return new Account(login(email, "password123", 200), email);
    }

    private String admin() throws Exception {
        return login("admin@demo.dev", "Demo@1234", 200);
    }

    private long fundedProduct(String owner) throws Exception {
        long id = send(post("/projects"), owner, "{\"projectName\":\"Item " + UUID.randomUUID()
                + "\",\"description\":\"d\",\"reviewersNeeded\":2,\"payPerReview\":100}", 201).get("id").asLong();
        send(post("/payments/deposit/" + id), owner, null, 201);
        return id;
    }

    // PostgreSQL rejects the insert a read-only dashboard would need; H2 lets it through, so check the row.
    @Test
    void readingTheReviewerDashboardWritesNothing() throws Exception {
        String reviewer = register("REVIEWER").token();
        long id = send(get("/users/me"), reviewer, null, 200).get("id").asLong();

        JsonNode stats = send(get("/api/v1/dashboard/reviewer"), reviewer, null, 200);

        assertEquals(0, stats.get("walletBalance").asInt());
        assertTrue(wallets.findByUserId(id).isEmpty());
    }

    // Without an offset a browser reads server time as its own, so "just now" shows as hours ago.
    @Test
    void timestampsCarryAnOffset() throws Exception {
        String owner = register("DEVELOPER").token();

        String createdAt = send(post("/projects"), owner, "{\"projectName\":\"Time " + UUID.randomUUID()
                + "\",\"description\":\"d\",\"reviewersNeeded\":1,\"payPerReview\":100}", 201)
                .get("createdAt").asText();

        java.time.OffsetDateTime.parse(createdAt);
    }

    @Test
    void onlyTheSuperAdminOpensAdminScreens() throws Exception {
        send(get("/admin/stats"), register("DEVELOPER").token(), null, 403);
        send(get("/admin/users"), register("REVIEWER").token(), null, 403);
        send(get("/admin/stats"), admin(), null, 200);
    }

    @Test
    void blockedUserLosesAccessAtOnce() throws Exception {
        Account reviewer = register("REVIEWER");
        long id = send(get("/users/me"), reviewer.token(), null, 200).get("id").asLong();

        send(post("/admin/users/" + id + "/blocked?value=true"), admin(), null, 200);

        send(get("/users/me"), reviewer.token(), null, 401);
        login(reviewer.email(), "password123", 403);
    }

    @Test
    void hiddenProductLeavesTheHomePageAndCannotBeTaken() throws Exception {
        String owner = register("DEVELOPER").token();
        long id = fundedProduct(owner);
        assertTrue(send(get("/api/v1/public/products"), null, null, 200).toString().contains("\"id\":" + id + ","));

        send(post("/admin/products/" + id + "/hidden?value=true"), admin(), null, 200);

        assertFalse(send(get("/api/v1/public/products"), null, null, 200).toString().contains("\"id\":" + id + ","));
        send(post("/projects/" + id + "/assign"), register("REVIEWER").token(), null, 409);
    }

    @Test
    void rejectedWithdrawalReturnsTheMoneyOnce() throws Exception {
        String owner = register("DEVELOPER").token();
        String reviewer = register("REVIEWER").token();
        long id = fundedProduct(owner);
        send(post("/projects/" + id + "/assign"), reviewer, null, 200);
        long feedback = send(post("/api/v1/feedback/project/" + id), reviewer,
                "{\"rating\":5,\"comment\":\"Works well for me\"}", 201).get("id").asLong();
        send(post("/api/v1/feedback/" + feedback + "/approve"), owner, null, 200);
        send(post("/wallet/withdraw"), reviewer, "{\"amount\":60,\"upiId\":\"riya@okbank\"}", 200);

        long withdrawal = send(get("/wallet/withdrawals"), reviewer, null, 200).get(0).get("id").asLong();
        String admin = admin();
        send(post("/admin/withdrawals/" + withdrawal + "/reject"), admin, null, 200);
        send(post("/admin/withdrawals/" + withdrawal + "/reject"), admin, null, 409);

        assertEquals(100, send(get("/wallet"), reviewer, null, 200).get("balance").asInt());
    }

    @Test
    void webhookNeedsTheRightSignature() throws Exception {
        String body = "{\"event\":\"order.paid\",\"payload\":{\"payment\":{\"entity\":"
                + "{\"order_id\":\"order_unknown\",\"id\":\"pay_1\"}}}}";
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec("hook-secret".getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String good = HexFormat.of().formatHex(mac.doFinal(body.getBytes(StandardCharsets.UTF_8)));

        send(post("/payments/webhook").header("X-Razorpay-Signature", "00"), null, body, 400);
        send(post("/payments/webhook").header("X-Razorpay-Signature", good), null, body, 200);
    }

    @Test
    void supabaseSignInIsOffUntilConfigured() throws Exception {
        send(post("/api/v1/auth/supabase"), null, "{\"accessToken\":\"x\"}", 503);
    }
}

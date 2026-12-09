package com.tlcoach;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.ByteArrayInputStream;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:tlcoach-test;DB_CLOSE_DELAY=-1",
        "app.recordings-dir=target/test-recordings",
        "app.max-recording-bytes=5000",
        "app.max-user-recordings=3"
})
@AutoConfigureMockMvc
class ApiFlowTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    private String register(String name, String pw) throws Exception {
        String body = mapper.writeValueAsString(java.util.Map.of("username", name, "password", pw));
        String res = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return mapper.readTree(res).get("token").asText();
    }

    private static String bearer(String t) { return "Bearer " + t; }
    private static String uname() { return "u" + UUID.randomUUID().toString().substring(0, 8); }

    @Test
    void protectedEndpointsNeedToken() throws Exception {
        mvc.perform(get("/api/state")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/recordings")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/backup")).andExpect(status().isUnauthorized());
    }

    @Test
    void registerValidationAndDuplicate() throws Exception {
        String n = uname();
        register(n, "abcdef1");
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"" + n + "\",\"password\":\"abcdef1\"}")).andExpect(status().isConflict());
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"a\",\"password\":\"abcdef1\"}")).andExpect(status().isBadRequest());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"" + n + "\",\"password\":\"wrongpass\"}")).andExpect(status().isUnauthorized());
    }

    @Test
    void stateIsPerUserAndValidated() throws Exception {
        String a = register(uname(), "abcdef1"), b = register(uname(), "abcdef1");
        mvc.perform(put("/api/state").header("Authorization", bearer(a)).contentType(MediaType.APPLICATION_JSON)
                .content("{\"note\":\"Tiếng Việt\"}")).andExpect(status().isOk());
        mvc.perform(get("/api/state").header("Authorization", bearer(a))).andExpect(status().isOk())
                .andExpect(jsonPath("$.note").value("Tiếng Việt"));
        mvc.perform(get("/api/state").header("Authorization", bearer(b))).andExpect(status().isOk())
                .andExpect(content().json("{}"));
        mvc.perform(put("/api/state").header("Authorization", bearer(a)).contentType(MediaType.APPLICATION_JSON)
                .content("[1,2]")).andExpect(status().isBadRequest());
    }

    @Test
    void recordingsLifecycleAndLimits() throws Exception {
        String a = register(uname(), "abcdef1"), b = register(uname(), "abcdef1");
        byte[] data = new byte[1200];
        for (int i = 0; i < data.length; i++) data[i] = (byte) i;

        String res = mvc.perform(post("/api/recordings").param("label", "Thử").param("secs", "9").header("Authorization", bearer(a))
                .contentType("audio/webm;codecs=opus").content(data)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        JsonNode item = mapper.readTree(res);
        long id = item.get("id").asLong();
        assertEquals("Thử", item.get("label").asText());

        byte[] back = mvc.perform(get("/api/recordings/" + id + "/audio").header("Authorization", bearer(a)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
        assertEquals(data.length, back.length);

        mvc.perform(get("/api/recordings/" + id + "/audio").header("Authorization", bearer(b))).andExpect(status().isNotFound());
        mvc.perform(delete("/api/recordings/" + id).header("Authorization", bearer(b))).andExpect(status().isNotFound());

        mvc.perform(post("/api/recordings").header("Authorization", bearer(a)).contentType("text/html").content(data)).andExpect(status().isBadRequest());
        mvc.perform(post("/api/recordings").header("Authorization", bearer(a)).contentType("audio/webm").content(new byte[6000])).andExpect(status().isPayloadTooLarge());

        mvc.perform(post("/api/recordings?label=2").header("Authorization", bearer(a)).contentType("audio/webm").content(data)).andExpect(status().isOk());
        mvc.perform(post("/api/recordings?label=3").header("Authorization", bearer(a)).contentType("audio/webm").content(data)).andExpect(status().isOk());
        mvc.perform(post("/api/recordings?label=4").header("Authorization", bearer(a)).contentType("audio/webm").content(data)).andExpect(status().isConflict());

        mvc.perform(delete("/api/recordings/" + id).header("Authorization", bearer(a))).andExpect(status().isOk());
        mvc.perform(get("/api/recordings").header("Authorization", bearer(a))).andExpect(jsonPath("$.items.length()").value(2));
    }

    @Test
    void passwordChangeInvalidatesOldToken() throws Exception {
        String n = uname();
        String old = register(n, "abcdef1");
        mvc.perform(post("/api/auth/password").header("Authorization", bearer(old)).contentType(MediaType.APPLICATION_JSON)
                .content("{\"oldPassword\":\"nope123\",\"newPassword\":\"newpass1\"}")).andExpect(status().isForbidden());
        String res = mvc.perform(post("/api/auth/password").header("Authorization", bearer(old)).contentType(MediaType.APPLICATION_JSON)
                .content("{\"oldPassword\":\"abcdef1\",\"newPassword\":\"newpass1\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String fresh = mapper.readTree(res).get("token").asText();
        mvc.perform(get("/api/me").header("Authorization", bearer(old))).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/me").header("Authorization", bearer(fresh))).andExpect(status().isOk());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"" + n + "\",\"password\":\"newpass1\"}")).andExpect(status().isOk());
    }

    @Test
    void backupContainsStateAndRecordings() throws Exception {
        String a = register(uname(), "abcdef1");
        mvc.perform(put("/api/state").header("Authorization", bearer(a)).contentType(MediaType.APPLICATION_JSON).content("{\"x\":1}")).andExpect(status().isOk());
        mvc.perform(post("/api/recordings?label=Bak").header("Authorization", bearer(a)).contentType("audio/webm").content(new byte[100])).andExpect(status().isOk());
        var started = mvc.perform(get("/api/backup").header("Authorization", bearer(a))).andExpect(request().asyncStarted()).andReturn();
        byte[] zip = mvc.perform(asyncDispatch(started)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
        Set<String> names = new HashSet<>();
        try (ZipInputStream z = new ZipInputStream(new ByteArrayInputStream(zip))) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) names.add(e.getName());
        }
        assertTrue(names.contains("state.json"));
        assertTrue(names.contains("recordings.tsv"));
        assertTrue(names.stream().anyMatch(x -> x.startsWith("recordings/")));
    }
}

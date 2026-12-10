import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Bài 1.3 – equals() và hashCode()
 *
 * Chạy:  java B03_EqualsHashCode.java
 *
 * Quy tắc (contract): hai object equals nhau thì BẮT BUỘC có hashCode bằng nhau.
 * Quan sát 3 trường hợp:
 *  1. Không override gì: == và equals đều so địa chỉ → 2 user cùng email vẫn "khác nhau".
 *  2. Chỉ override equals, quên hashCode: equals = true nhưng HashSet vẫn không tìm thấy.
 *  3. Override cả hai: mọi thứ đúng.
 *  4. Bẫy: sửa field dùng để tính hashCode SAU KHI đã bỏ vào HashSet → object "biến mất".
 */
public class B03_EqualsHashCode {

    // 1. Không override: dùng equals/hashCode mặc định của Object (so địa chỉ)
    static class UserNoOverride {
        final String email;
        UserNoOverride(String email) { this.email = email; }
    }

    // 2. Chỉ override equals – SAI
    static class UserOnlyEquals {
        final String email;
        UserOnlyEquals(String email) { this.email = email; }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof UserOnlyEquals other)) return false;   // pattern matching (Java 16+)
            return email.equals(other.email);
        }
        // thiếu hashCode() → 2 object equals nhau nhưng hashCode khác nhau
    }

    // 3. Override cả hai – ĐÚNG
    static class User {
        final String email;
        User(String email) { this.email = email; }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof User other)) return false;
            return email.equals(other.email);
        }

        @Override
        public int hashCode() { return Objects.hash(email); }
    }

    // 4. Field có thể thay đổi (mutable) dùng trong hashCode – nguy hiểm
    static class MutableKey {
        String code;
        MutableKey(String code) { this.code = code; }

        @Override
        public boolean equals(Object o) {
            return o instanceof MutableKey other && Objects.equals(code, other.code);
        }

        @Override
        public int hashCode() { return Objects.hash(code); }
    }

    public static void main(String[] args) {
        System.out.println("=== 0. == so sánh tham chiếu, equals so sánh nội dung (với String) ===");
        String a = new String("java");
        String b = new String("java");
        System.out.println("  a == b      : " + (a == b) + "   (2 object khác nhau trên Heap)");
        System.out.println("  a.equals(b) : " + a.equals(b) + "    (cùng nội dung)");

        System.out.println("\n=== 1. Không override equals/hashCode ===");
        UserNoOverride n1 = new UserNoOverride("a@x.com");
        UserNoOverride n2 = new UserNoOverride("a@x.com");
        System.out.println("  n1.equals(n2) = " + n1.equals(n2));

        System.out.println("\n=== 2. Chỉ override equals, quên hashCode ===");
        UserOnlyEquals e1 = new UserOnlyEquals("a@x.com");
        UserOnlyEquals e2 = new UserOnlyEquals("a@x.com");
        System.out.println("  e1.equals(e2)        = " + e1.equals(e2));
        System.out.println("  hashCode bằng nhau?  = " + (e1.hashCode() == e2.hashCode()));
        Set<UserOnlyEquals> brokenSet = new HashSet<>();
        brokenSet.add(e1);
        System.out.println("  set.contains(e2)     = " + brokenSet.contains(e2) + "   ← SAI: HashSet tìm sai bucket");
        brokenSet.add(e2);
        System.out.println("  set.size() sau khi add e2 = " + brokenSet.size() + "   ← bị trùng lặp");

        System.out.println("\n=== 3. Override cả equals và hashCode ===");
        Set<User> set = new HashSet<>();
        set.add(new User("a@x.com"));
        System.out.println("  set.contains(new User(\"a@x.com\")) = " + set.contains(new User("a@x.com")));
        set.add(new User("a@x.com"));
        System.out.println("  set.size() sau khi add trùng = " + set.size());
        Map<User, String> roles = new HashMap<>();
        roles.put(new User("a@x.com"), "ADMIN");
        System.out.println("  map.get(new User(\"a@x.com\")) = " + roles.get(new User("a@x.com")));

        System.out.println("\n=== 4. Bẫy: sửa field sau khi đã bỏ vào HashSet ===");
        MutableKey key = new MutableKey("A");
        Set<MutableKey> keys = new HashSet<>();
        keys.add(key);
        key.code = "B";                               // hashCode đổi, nhưng object vẫn nằm ở bucket cũ
        System.out.println("  keys.contains(key) = " + keys.contains(key) + "   ← object 'biến mất'");
        System.out.println("  keys.size()        = " + keys.size() + "      ← nhưng vẫn còn trong set");
        System.out.println("  Bài học: key của HashMap/HashSet nên là immutable (xem B04).");
    }
}

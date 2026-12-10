import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/**
 * Bài 1.10 – Stream API (Stream pipeline)
 *
 * Chạy:  java B10_Stream.java
 *
 * Quan sát:
 *  1. Đánh giá lười (lazy evaluation): không có thao tác kết thúc (terminal operation) thì không chạy gì.
 *     Có rồi thì từng phần tử đi hết dây chuyền, và limit() dừng sớm.
 *  2. Các thao tác hay dùng: filter, map, sorted, toList.
 *  3. Gom nhóm (grouping): groupingBy, counting, averagingDouble, partitioningBy.
 *  4. flatMap: "làm phẳng" list lồng nhau.
 *  5. reduce và các stream số (mapToDouble...sum).
 *  6. Bài tập mẫu: top 3 khách chi nhiều nhất.
 *  7. Stream chỉ dùng được 1 lần.
 */
public class B10_Stream {

    record Employee(String name, String dept, double salary) {}

    record Order(String customer, List<String> items, double total) {}

    public static void main(String[] args) {
        List<Employee> emps = List.of(
                new Employee("An", "IT", 1500),
                new Employee("Bình", "IT", 2000),
                new Employee("Chi", "HR", 1200),
                new Employee("Dũng", "IT", 900),
                new Employee("Hà", "HR", 1800));

        System.out.println("=== 1. Lazy: chưa có thao tác kết thúc ===");
        var pipeline = emps.stream()
                .filter(e -> {
                    System.out.println("  filter " + e.name());
                    return e.salary() > 1000;
                });
        System.out.println("  (không có dòng 'filter' nào in ra ở trên → chưa chạy)");
        System.out.println("  Thêm map + limit(2) + toList():");
        List<String> firstTwo = pipeline
                .map(e -> {
                    System.out.println("  map    " + e.name());
                    return e.name();
                })
                .limit(2)
                .toList();
        System.out.println("  kết quả " + firstTwo + " ← Hà không bị filter vì limit(2) dừng sớm");

        System.out.println("\n=== 2. filter → sorted → map → toList ===");
        List<String> itHighPaid = emps.stream()
                .filter(e -> e.dept().equals("IT"))
                .filter(e -> e.salary() > 1000)
                .sorted(Comparator.comparingDouble(Employee::salary).reversed())
                .map(Employee::name)
                .toList();
        System.out.println("  IT lương > 1000, giảm dần: " + itHighPaid);

        System.out.println("\n=== 3. Gom nhóm ===");
        Map<String, Long> countByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, Collectors.counting()));
        Map<String, Double> avgByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, Collectors.averagingDouble(Employee::salary)));
        Map<String, List<String>> namesByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept,
                        Collectors.mapping(Employee::name, Collectors.toList())));
        Map<Boolean, List<String>> split = emps.stream()
                .collect(Collectors.partitioningBy(e -> e.salary() >= 1500,
                        Collectors.mapping(Employee::name, Collectors.toList())));
        System.out.println("  đếm theo phòng      : " + countByDept);
        System.out.println("  lương TB theo phòng : " + avgByDept);
        System.out.println("  tên theo phòng      : " + namesByDept);
        System.out.println("  chia >= 1500 / < 1500: " + split);

        System.out.println("\n=== 4. flatMap ===");
        List<Order> orders = List.of(
                new Order("An", List.of("bàn phím", "chuột"), 700),
                new Order("Bình", List.of("màn hình"), 3000),
                new Order("An", List.of("chuột", "tai nghe"), 900),
                new Order("Chi", List.of("bàn phím"), 500),
                new Order("Dũng", List.of("ghế"), 1200));
        List<String> allItems = orders.stream()
                .flatMap(o -> o.items().stream())       // Stream<List<String>> → Stream<String>
                .distinct()
                .sorted()
                .toList();
        System.out.println("  mọi sản phẩm đã bán (không trùng): " + allItems);

        System.out.println("\n=== 5. reduce và stream số ===");
        double total = emps.stream().mapToDouble(Employee::salary).sum();
        double max = emps.stream().mapToDouble(Employee::salary).max().orElse(0);
        int sumSquares = IntStream.rangeClosed(1, 4).map(i -> i * i).reduce(0, Integer::sum);
        System.out.println("  tổng lương = " + total + ", cao nhất = " + max);
        System.out.println("  1² + 2² + 3² + 4² = " + sumSquares);
        boolean anyLow = emps.stream().anyMatch(e -> e.salary() < 1000);
        System.out.println("  có ai lương < 1000? " + anyLow);

        System.out.println("\n=== 6. Bài tập mẫu: top 3 khách chi nhiều nhất ===");
        orders.stream()
                .collect(Collectors.groupingBy(Order::customer, Collectors.summingDouble(Order::total)))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                .limit(3)
                .forEach(e -> System.out.println("  " + e.getKey() + " → " + e.getValue()));

        System.out.println("\n=== 7. Stream chỉ dùng 1 lần ===");
        var s = emps.stream();
        s.count();
        try {
            s.count();
        } catch (IllegalStateException e) {
            System.out.println("  gọi lần 2 → IllegalStateException: " + e.getMessage());
        }
    }
}

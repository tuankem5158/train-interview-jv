import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.lang.management.ThreadMXBean;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Bài A.2 – Deadlock: tái hiện, phát hiện bằng ThreadMXBean, và 2 cách sửa
 *
 * Chạy:  java MA02_Deadlock.java      (cần Java 21: ~/.jdks/corretto-21.0.5/bin/java MA02_Deadlock.java)
 *
 * Quan sát:
 *  1. T1 chuyển A→B (khóa A rồi chờ B), T2 chuyển B→A (khóa B rồi chờ A) → vòng chờ (circular wait) → deadlock.
 *     Hai thread là daemon thread nên chương trình vẫn kết thúc được dù chúng bị kẹt mãi.
 *  2. ThreadMXBean.findDeadlockedThreads() tìm ra đúng 2 thread T1, T2 và cho biết mỗi thread đang chờ khóa
 *     nào, khóa đó do ai giữ – giống thông tin "Found one Java-level deadlock" trong jstack.
 *  3. Sửa 1 – khóa theo thứ tự cố định (lock ordering, id nhỏ trước): không thể có vòng chờ, số dư cuối 950 / 1050.
 *  4. Sửa 2 – ReentrantLock.tryLock(timeout): không lấy được khóa thứ hai thì nhả khóa đang giữ, chờ ngẫu nhiên
 *     rồi thử lại; cả 2 giao dịch đều xong. Số lần thử lại có thể khác giữa các lần chạy.
 */
public class MA02_Deadlock {

    static class Account {
        final long id;
        long balance;
        final ReentrantLock lock = new ReentrantLock();
        Account(long id, long balance) { this.id = id; this.balance = balance; }
        @Override public String toString() { return "Account#" + id; }
    }

    // LỖI: khóa theo thứ tự tham số. Latch đảm bảo cả 2 thread đều giữ khóa đầu tiên → deadlock chắc chắn xảy ra
    static void transferBad(Account from, Account to, long amount, CountDownLatch bothHoldFirstLock) {
        synchronized (from) {
            bothHoldFirstLock.countDown();
            try { bothHoldFirstLock.await(); } catch (InterruptedException e) { return; }
            synchronized (to) {                      // chờ mãi: thread kia đang giữ 'to'
                from.balance -= amount;
                to.balance += amount;
            }
        }
    }

    // SỬA 1: luôn khóa theo CÙNG MỘT THỨ TỰ (id nhỏ trước)
    static void transferOrdered(Account from, Account to, long amount) {
        Account first = from.id < to.id ? from : to;
        Account second = (first == from) ? to : from;
        synchronized (first) {
            synchronized (second) {
                if (from.balance < amount) throw new IllegalStateException("Không đủ số dư");
                from.balance -= amount;
                to.balance += amount;
            }
        }
    }

    // SỬA 2: tryLock có timeout – không lấy đủ khóa thì nhả hết và thử lại (tránh giữ-và-chờ, hold and wait)
    static int transferTryLock(Account from, Account to, long amount) throws InterruptedException {
        int attempts = 0;
        while (true) {
            attempts++;
            if (from.lock.tryLock(50, TimeUnit.MILLISECONDS)) {
                try {
                    Thread.sleep(20);                // cố tình làm chậm để dễ tranh chấp
                    if (to.lock.tryLock(50, TimeUnit.MILLISECONDS)) {
                        try {
                            from.balance -= amount;
                            to.balance += amount;
                            return attempts;
                        } finally {
                            to.lock.unlock();
                        }
                    }
                } finally {
                    from.lock.unlock();              // LUÔN unlock trong finally
                }
            }
            // chờ ngẫu nhiên (jitter) để 2 thread không lặp lại đúng nhịp nhau (livelock)
            Thread.sleep(5 + (long) (Math.random() * 30));
            if (attempts >= 50) throw new IllegalStateException("Bỏ cuộc sau 50 lần");
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. Tạo deadlock thật (daemon thread để chương trình vẫn thoát được) ===");
        Account a = new Account(1, 1_000), b = new Account(2, 1_000);
        CountDownLatch latch = new CountDownLatch(2);
        Thread t1 = new Thread(() -> transferBad(a, b, 100, latch), "T1-chuyen-A-sang-B");
        Thread t2 = new Thread(() -> transferBad(b, a, 50, latch), "T2-chuyen-B-sang-A");
        t1.setDaemon(true);
        t2.setDaemon(true);
        t1.start();
        t2.start();
        t1.join(500);                                // chờ có giới hạn, KHÔNG join() vô hạn
        System.out.println("  Sau 500ms: T1 còn sống = " + t1.isAlive() + ", T2 còn sống = " + t2.isAlive()
                + ", trạng thái T1 = " + t1.getState());

        System.out.println("\n=== 2. Phát hiện deadlock bằng ThreadMXBean (giống jstack) ===");
        ThreadMXBean mx = ManagementFactory.getThreadMXBean();
        long[] ids = null;
        for (int i = 0; i < 30 && ids == null; i++) {  // thử tối đa ~3s
            ids = mx.findDeadlockedThreads();
            if (ids == null) Thread.sleep(100);
        }
        if (ids == null) {
            System.out.println("  Không phát hiện deadlock (bất thường) – thử chạy lại");
        } else {
            System.out.println("  Phát hiện " + ids.length + " thread bị deadlock:");
            for (ThreadInfo info : mx.getThreadInfo(ids)) {
                System.out.println("   - \"" + info.getThreadName() + "\" " + info.getThreadState()
                        + ", chờ khóa " + info.getLockName().replaceAll("@.*", "")
                        + " đang bị giữ bởi \"" + info.getLockOwnerName() + "\"");
            }
        }
        System.out.println("  Ngoài đời: chạy 'jstack <pid>' hoặc 'jcmd <pid> Thread.print' trên app bị treo.");

        System.out.println("\n=== 3. Sửa 1: khóa theo thứ tự cố định (lock ordering) ===");
        Account c = new Account(1, 1_000), d = new Account(2, 1_000);
        Thread s1 = new Thread(() -> transferOrdered(c, d, 100), "S1");
        Thread s2 = new Thread(() -> transferOrdered(d, c, 50), "S2");
        s1.start(); s2.start();
        s1.join(2_000); s2.join(2_000);
        System.out.println("  Số dư: " + c.balance + " / " + d.balance + " (mong đợi 950 / 1050)");

        System.out.println("\n=== 4. Sửa 2: ReentrantLock.tryLock(timeout) + nhả khóa và thử lại ===");
        Account e = new Account(1, 1_000), f = new Account(2, 1_000);
        int[] attempts = new int[2];
        Thread r1 = new Thread(() -> { try { attempts[0] = transferTryLock(e, f, 100); } catch (InterruptedException ignored) { } });
        Thread r2 = new Thread(() -> { try { attempts[1] = transferTryLock(f, e, 50); } catch (InterruptedException ignored) { } });
        r1.start(); r2.start();
        r1.join(5_000); r2.join(5_000);
        System.out.println("  Số dư: " + e.balance + " / " + f.balance + " (mong đợi 950 / 1050)");
        System.out.println("  Số lần thử: R1 = " + attempts[0] + ", R2 = " + attempts[1] + " (có thể khác giữa các lần chạy)");

        System.out.println("\n  main kết thúc; T1, T2 (daemon) vẫn kẹt nhưng JVM không chờ daemon thread.");
    }
}

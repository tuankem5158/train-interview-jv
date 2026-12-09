/* Dữ liệu luyện tập: dạng câu hỏi, ngân hàng câu hỏi, bài nghe, ngữ pháp, lịch 30 ngày.
   Nguồn: mau-cau-hoi-phong-van.md, du-doan-cau-hoi-Thomas.html. Từ vựng: vocab-data.js (sinh tự động). */

window.TYPES = [
  { id: 'def', n: 1, name: 'Định nghĩa', trig: 'What is … / What does … mean? / Can you explain …', tense: 'Hiện tại đơn', want: 'Giải thích một khái niệm là gì',
    frame: ['X is a … that … .', 'We use it to … .', 'For example, … .'],
    example: 'Dependency injection is a way to give an object the things it needs. Spring creates the objects and injects them for us. We use it to make code easier to test. For example, I inject the repository into the service through the constructor.',
    tip: 'Nhớ -s ngôi thứ ba: Spring creates, it helps.' },
  { id: 'cmp', n: 2, name: 'So sánh', trig: "What's the difference between … / … or … which is better? / Compare …", tense: 'Hiện tại đơn + so sánh hơn', want: 'So sánh hai thứ, khi nào dùng cái nào',
    frame: ['The main difference is … .', 'A … , while B … .', 'I use A when … , and B when … .'],
    example: 'The main difference is that a class can implement many interfaces, but it can extend only one abstract class. An interface is more flexible. I use an abstract class when I need shared code.',
    tip: 'faster (không phải more faster); different from (không phải different with).' },
  { id: 'how', n: 3, name: 'Cơ chế', trig: 'How does … work? / What happens when … ?', tense: 'Hiện tại đơn + từ trình tự (+ bị động)', want: 'Giải thích từng bước nó chạy thế nào',
    frame: ['First, … .', 'Then, … .', 'If … , … .', 'Finally, … .'],
    example: 'First, HashMap calculates the hash code of the key. Then, it uses the hash to find a bucket. If two keys are in the same bucket, they are stored in a list. When we call get(), it finds the bucket and uses equals() to find the right key.',
    tip: 'Dùng First / Then / Next / Finally để nói trôi chảy; bị động: is loaded, is created.' },
  { id: 'why', n: 4, name: 'Lý do', trig: 'Why …? / Why do we need …? / Why not …?', tense: 'Hiện tại đơn (Why did you → quá khứ)', want: 'Giải thích lý do',
    frame: ['Because … .', 'We use it to … .', 'The reason is that … .', 'If we don\'t …, … will … .'],
    example: 'We use a connection pool to reuse connections. Creating a new connection is slow, so each request would wait. If we don\'t use a pool, every request will open a new connection and the database can crash.',
    tip: 'Không dùng cả "because … so …". Chọn một. "Why did you …" → trả lời quá khứ.' },
  { id: 'exp', n: 5, name: 'Kinh nghiệm', trig: 'Have you ever … ? / Have you used … ? / Do you have experience with … ?', tense: 'Hiện tại hoàn thành → quá khứ đơn', want: 'Bạn đã từng làm việc đó chưa',
    frame: ['Yes, I have. In my last project, I used … to … .', "No, I haven't used it in production. But I … ."],
    example: "No, I haven't used Kafka in production. But I built a small demo with Spring Kafka, so I understand producers, consumers and partitions.",
    tip: 'Trả lời có/không dùng have + V3, kể chi tiết thì chuyển ngay sang quá khứ đơn. experience WITH (không phải about); for two years / since 2023.' },
  { id: 'story', n: 6, name: 'Kể chuyện (STAR)', trig: 'Tell me about a time … / Describe a project … / What was the biggest challenge?', tense: 'QUÁ KHỨ ĐƠN từ đầu đến cuối', want: 'Kể một chuyện thật bạn đã làm',
    frame: ['S: In my last project, we … .', 'T: I was responsible for … .', 'A: I checked … and found … . I fixed it by … .', 'R: After that, … went down from … to … .'],
    example: 'In my last project, the order page was very slow. It took about three seconds. I turned on the SQL log and found 101 queries on one page. The reason was lazy loading. I fixed it with JOIN FETCH. After that, the page took only 200 milliseconds. Now I always check the SQL log for list pages.',
    tip: 'Lỗi số 1 của người Việt: quên chia quá khứ. Last year I FIXED (không phải fix).' },
  { id: 'hyp', n: 7, name: 'Tình huống giả định', trig: 'What would you do if … ? / What if … ? / Suppose … / Imagine …', tense: 'would + V', want: 'Bạn sẽ xử lý thế nào nếu…',
    frame: ['First, I would … .', 'Then, I would … .', 'If … , I would … .'],
    example: "First, I would check the logs and the monitoring dashboard. Then I would find which step is slow. If the problem is the database, I would check the slow queries. I wouldn't restart the server before I find the cause.",
    tip: 'Nói theo thứ tự: First, Then, If. "It depends on …" là câu an toàn.' },
  { id: 'design', n: 8, name: 'Thiết kế', trig: 'How would you design … ? / Design a … / How would you handle 1,000 requests per second?', tense: 'would / will', want: 'Thiết kế một hệ thống',
    frame: ['Before I start, can I ask some questions?', 'I would have … services.', 'I would store … in … because … .', 'One problem is … To solve it, I would … .', 'The trade-off is … .'],
    example: 'Before I start, can I ask some questions? How many users do we have? About 100,000 bookings a day is around one request per second, so one service is enough. I would send an event to a queue, and the point service would add the points. To avoid duplicate points, I would use an idempotency key. The trade-off is a small delay.',
    tip: 'Luôn hỏi lại yêu cầu và ước lượng tải trước khi vẽ.' },
  { id: 'choose', n: 9, name: 'Lựa chọn', trig: 'Which would you choose … ? / Would you use X or Y? / Should we … ? / Is it a good idea to … ?', tense: 'would', want: 'Chọn một phương án và giải thích',
    frame: ['I would choose X, because … .', 'But if … , I would choose Y.', 'It depends on … .'],
    example: 'I would choose a local cache because it is faster and simpler. But if we have many pods and the data must be the same everywhere, I would choose Redis.',
    tip: 'Luôn có lý do + điều kiện đổi ý (But if …).' },
  { id: 'follow', n: 10, name: 'Hỏi tiếp (follow-up)', trig: 'Can you elaborate? / How exactly did you do that? / What was your role? / Why not … ?', tense: 'Giữ thì của câu trước', want: 'Đào sâu: nói cụ thể hơn',
    frame: ['Sure. For example, … .', 'I was responsible for … (dùng I, không dùng we).', 'We considered it, but … .'],
    example: 'Sure. For example, I wrote the retry logic myself. I was responsible for the consumer. We used a dead-letter topic for messages that failed three times.',
    tip: 'What did YOU do → trả lời bằng I. Không biết thì nói thật và nêu cách bạn sẽ tìm hiểu.' },
  { id: 'beh', n: 11, name: 'Cá nhân / behavioral', trig: 'Can you introduce yourself? / What are your strengths? / Why do you want this job? / Where do you see yourself in 3 years?', tense: 'Hiện tại + quá khứ', want: 'Câu hỏi về con người bạn',
    frame: ["I'm a … with … years of experience.", 'I am good at … . For example, … .', 'I would like to become … .'],
    example: "I'm a Java developer with ten years of experience. I mainly work with Java, Spring Boot and PostgreSQL. In my last project, I led a team of seven. I am good at breaking big problems into small tasks.",
    tip: 'Điểm yếu: nói điểm yếu thật nhưng đang cải thiện ("My English is not strong yet, but I practice every day").' },
];

/* Ngân hàng câu hỏi: q = câu hỏi tiếng Anh, t = id dạng */
window.QUESTIONS = [
  // định nghĩa
  { q: 'What is dependency injection?', t: 'def' }, { q: 'What does the Transactional annotation do?', t: 'def' },
  { q: 'What do you mean by idempotent?', t: 'def' }, { q: 'Can you explain what a thread pool is?', t: 'def' },
  { q: 'What is a race condition?', t: 'def' }, { q: 'What is the N plus one problem?', t: 'def' },
  { q: 'What is a consumer group in Kafka?', t: 'def' }, { q: 'What is a circuit breaker?', t: 'def' },
  { q: 'What is garbage collection?', t: 'def' }, { q: 'What is a dead-letter topic?', t: 'def' },
  // so sánh
  { q: "What's the difference between an interface and an abstract class?", t: 'cmp' },
  { q: 'ArrayList or LinkedList, which one is better?', t: 'cmp' },
  { q: 'How is optimistic locking different from pessimistic locking?', t: 'cmp' },
  { q: 'Compare a monolith and microservices.', t: 'cmp' },
  { q: "What's the difference between a requests and a limits setting in Kubernetes?", t: 'cmp' },
  { q: 'What is the difference between authentication and authorization?', t: 'cmp' },
  { q: 'How is a checked exception different from an unchecked exception?', t: 'cmp' },
  // cơ chế
  { q: 'How does HashMap work?', t: 'how' }, { q: 'How does garbage collection work?', t: 'how' },
  { q: 'What happens when you call a Transactional method?', t: 'how' },
  { q: 'What happens when you type a URL and press Enter?', t: 'how' },
  { q: 'How does Kafka make sure that messages are not lost?', t: 'how' },
  { q: 'How does a connection pool work?', t: 'how' }, { q: 'How does lazy loading work in Hibernate?', t: 'how' },
  { q: 'How does Spring create a bean?', t: 'how' },
  // lý do
  { q: 'Why is String immutable?', t: 'why' }, { q: 'Why do we need a connection pool?', t: 'why' },
  { q: 'Why did you choose PostgreSQL?', t: 'why' }, { q: 'Why not use eager loading?', t: 'why' },
  { q: 'Why do we use a cache?', t: 'why' }, { q: 'Why is a duplicate message a problem?', t: 'why' },
  { q: 'Why did you migrate to Spring Boot 3?', t: 'why' },
  // kinh nghiệm
  { q: 'Have you ever worked with Kafka?', t: 'exp' }, { q: 'Have you used Docker?', t: 'exp' },
  { q: 'Have you ever had a production issue?', t: 'exp' }, { q: 'Do you have experience with microservices?', t: 'exp' },
  { q: 'Are you familiar with Kubernetes?', t: 'exp' }, { q: 'Have you worked with AWS before?', t: 'exp' },
  { q: 'Are you still doing hands-on coding?', t: 'exp' }, { q: 'How did you use Redis in your projects?', t: 'exp' },
  // kể chuyện
  { q: 'Tell me about a time you fixed a difficult bug.', t: 'story' },
  { q: 'Describe a challenging project you worked on.', t: 'story' },
  { q: 'Give me an example of a performance problem you solved.', t: 'story' },
  { q: 'What was the biggest challenge in your last project?', t: 'story' },
  { q: 'In the last ten years, which is the most challenging project you have tackled?', t: 'story' },
  { q: 'Tell me about a time you disagreed with a teammate.', t: 'story' },
  { q: 'Tell me about a time you missed a deadline.', t: 'story' },
  { q: 'How did you find the problem?', t: 'story' },
  { q: 'You led the migration to AWS. What were the biggest risks?', t: 'story' },
  // giả định
  { q: 'What would you do if the API is very slow in production?', t: 'hyp' },
  { q: 'What if the database goes down?', t: 'hyp' },
  { q: 'Imagine a message is processed twice. What happens?', t: 'hyp' },
  { q: 'Suppose you have ten thousand users at the same time. How would you handle it?', t: 'hyp' },
  { q: 'What would you do if you do not agree with your team lead?', t: 'hyp' },
  { q: 'If we gave you a fifteen-year-old system with no documentation, how would you migrate it?', t: 'hyp' },
  { q: 'The AI changes five hundred files and says all tests pass. What would you do?', t: 'hyp' },
  // thiết kế
  { q: 'How would you design a URL shortener?', t: 'design' },
  { q: 'Design a point system for our booking app. Every ten dollars gives ten points.', t: 'design' },
  { q: 'How would you handle one thousand requests per second?', t: 'design' },
  { q: 'How would you make this API faster?', t: 'design' },
  { q: 'Ten thousand vehicles send their location every five seconds. How would you design it?', t: 'design' },
  // lựa chọn
  { q: 'Which would you choose, Kafka or RabbitMQ?', t: 'choose' },
  { q: 'Would you use Redis or a local cache here?', t: 'choose' },
  { q: 'Should we use microservices for this project?', t: 'choose' },
  { q: 'Is it a good idea to use eager loading?', t: 'choose' },
  { q: 'Would you use a separate database for each tenant?', t: 'choose' },
  // follow-up
  { q: 'Can you elaborate?', t: 'follow' }, { q: 'Could you go deeper?', t: 'follow' },
  { q: 'How exactly did you do that?', t: 'follow' }, { q: 'What was your role?', t: 'follow' },
  { q: 'Why not use Kafka for this?', t: 'follow' }, { q: 'How did you measure it?', t: 'follow' },
  { q: 'What was the result?', t: 'follow' }, { q: 'What did you learn?', t: 'follow' },
  { q: 'Are you sure about that?', t: 'follow' }, { q: 'What would happen if the service goes down?', t: 'follow' },
  // cá nhân
  { q: 'Can you introduce yourself?', t: 'beh' }, { q: 'What are your strengths?', t: 'beh' },
  { q: 'What is your weakness?', t: 'beh' }, { q: 'Why do you want this job?', t: 'beh' },
  { q: 'Where do you see yourself in three years?', t: 'beh' }, { q: 'How do you handle pressure and deadlines?', t: 'beh' },
  { q: 'How do you use AI in your daily work?', t: 'beh' }, { q: 'How do you review your team members pull requests?', t: 'beh' },
  { q: 'How do you evaluate a candidate in a technical interview?', t: 'beh' },
  { q: 'Do you have any questions for us?', t: 'beh' },
];

/* Bài nghe ý chính: câu hỏi dài, người phỏng vấn thật hay nói */
window.GIST = [
  { text: "Thanks for the introduction. I see you have worked with Spring Boot for a long time. Can you tell me about a time you fixed a difficult production bug? And what was your role?", t: 'story',
    opts: ['Kể về một lần sửa bug production khó, và vai trò của bạn', 'Giải thích Spring Boot hoạt động thế nào', 'Bạn muốn làm việc bao lâu ở công ty'], ok: 0 },
  { text: "Let's talk about messaging. Have you worked with Kafka? If yes, tell me how you handled duplicate messages. If not, tell me what you know about it.", t: 'exp',
    opts: ['Bạn có dùng Kafka chưa; nếu rồi thì xử lý message trùng thế nào, chưa thì nói điều bạn biết', 'So sánh Kafka và RabbitMQ', 'Thiết kế hệ thống Kafka cho 1000 request/giây'], ok: 0 },
  { text: "Imagine the point system has two pods and one of them goes down. What happens to the messages? Is there any problem? How would you fix it?", t: 'hyp',
    opts: ['Nếu một trong hai pod chết thì message ra sao, có vấn đề gì và sửa thế nào', 'Kể lại lần bạn nâng cấp hệ thống point', 'Bạn muốn có bao nhiêu pod trong hệ thống'], ok: 0 },
  { text: "You said you used Redis. Why did you choose Redis and not a local cache? What was the trade-off?", t: 'why',
    opts: ['Vì sao chọn Redis mà không dùng local cache, và đánh đổi là gì', 'Redis là gì và hoạt động thế nào', 'Bạn đã dùng Redis bao lâu'], ok: 0 },
  { text: "In your CV, you wrote that you led the migration from Spring Boot 2 to Spring Boot 3. What are the most critical steps? And how did you test it?", t: 'story',
    opts: ['Các bước quan trọng nhất khi nâng cấp Spring Boot 2 lên 3, và test thế nào', 'Spring Boot 3 khác Spring Boot 2 ở điểm nào', 'Bạn có muốn nâng cấp lên bản mới nhất không'], ok: 0 },
  { text: "Okay. Before you draw anything, can you tell me what questions you want to ask me about the system? How many users do we have? What do you want to know?", t: 'design',
    opts: ['Trước khi vẽ, bạn muốn hỏi lại tôi những yêu cầu gì về hệ thống', 'Bạn có bao nhiêu người dùng', 'Bạn đã vẽ hệ thống nào trước đây'], ok: 0 },
  { text: "That is interesting. Can you elaborate on that? What did you do exactly, and how did you measure the result?", t: 'follow',
    opts: ['Nói rõ hơn: cụ thể bạn làm gì và đo kết quả thế nào', 'Bạn có thể lặp lại câu trả lời lần trước không', 'Kết quả này có đúng với kế hoạch không'], ok: 0 },
  { text: "Let's say you have to choose between a monolith and microservices for a new project with a team of five. Which one would you choose, and why?", t: 'choose',
    opts: ['Dự án mới, team 5 người: chọn monolith hay microservices và vì sao', 'Kể về dự án microservices gần nhất của bạn', 'Bạn cần bao nhiêu người trong team'], ok: 0 },
  { text: "Your team member sends a pull request with five hundred changed files, and he says the AI wrote everything and all the tests pass. How do you review it?", t: 'hyp',
    opts: ['PR 500 file do AI viết, test đều pass: bạn review thế nào', 'Bạn dùng AI nào để viết code', 'Bạn có cho phép đồng đội dùng AI không'], ok: 0 },
  { text: "Where do you see yourself in three years? And do you want to stay technical, or do you want to move to a management role?", t: 'beh',
    opts: ['3 năm nữa bạn thấy mình ở đâu; muốn giữ hướng kỹ thuật hay lên quản lý', 'Bạn đã làm quản lý được bao lâu', 'Bạn muốn làm ở công ty này 3 năm không'], ok: 0 },
  { text: "What is the difference between requests and limits in Kubernetes? And what happens if a pod uses more memory than its limit?", t: 'cmp',
    opts: ['Khác nhau giữa requests và limits, và pod dùng quá limit bộ nhớ thì sao', 'Kubernetes giới hạn pod bằng cách nào', 'Bạn dùng bao nhiêu memory cho một pod'], ok: 0 },
  { text: "Thank you. We are almost at the end. Do you have any questions for us? For example, about the team, the project, or the process.", t: 'beh',
    opts: ['Sắp hết giờ, bạn có câu hỏi nào cho chúng tôi (team, dự án, quy trình) không', 'Bạn có muốn kết thúc buổi phỏng vấn ngay không', 'Bạn có thể giới thiệu thêm về team của bạn không'], ok: 0 },
];

/* Mẹo/lỗi tiếng Anh hay mắc: dùng cho bài "chọn câu đúng" */
window.GRAMMAR = [
  { cat: 'Quên chia quá khứ khi kể chuyện', items: [
    ['Last month I fixed a bug in the payment service.', 'Last month I fix a bug in the payment service.'],
    ['The page was slow, so I checked the log.', 'The page is slow, so I check the log.'],
    ['After that, the response time went down to 200 ms.', 'After that, the response time go down to 200 ms.'],
    ['We chose PostgreSQL because the team knew it well.', 'We choose PostgreSQL because the team know it well.'] ] },
  { cat: 'Quên -s ngôi thứ ba số ít', items: [
    ['The service calls the API and returns a JSON.', 'The service call the API and return a JSON.'],
    ['Spring creates the bean and injects it.', 'Spring create the bean and inject it.'],
    ['It helps us to reuse connections.', 'It help us to reuse connections.'],
    ['HashMap uses the hash code to find a bucket.', 'HashMap use the hash code to find a bucket.'] ] },
  { cat: 'Quên số nhiều', items: [
    ['We have many requests at the same time.', 'We have many request at the same time.'],
    ['There are two threads in the pool.', 'There are two thread in the pool.'],
    ['I reduced the number of queries.', 'I reduced the number of query.'],
    ['Each service has its own database tables.', 'Each service has its own database table, many different.'] ] },
  { cat: 'Sai giới từ', items: [
    ['I have experience with Java.', 'I have experience about Java.'],
    ['An interface is different from an abstract class.', 'An interface is different with an abstract class.'],
    ['I am responsible for the backend.', 'I am responsible of the backend.'],
    ['I am interested in this position.', 'I am interested on this position.'] ] },
  { cat: 'for / since', items: [
    ['I have worked with Java for two years.', 'I have worked with Java since two years.'],
    ['I have worked with Java since 2023.', 'I have worked with Java for 2023.'],
    ['We have used Redis for six months.', 'We have used Redis since six months.'],
    ['She has led the team since January.', 'She has led the team for January.'] ] },
  { cat: 'Thiếu động từ "be"', items: [
    ['It is very fast.', 'It very fast.'],
    ['I was responsible for the migration.', 'I responsible for the migration.'],
    ['The query is slow because there is no index.', 'The query slow because there no index.'],
    ['We are using Docker for local development.', 'We using Docker for local development.'] ] },
  { cat: 'So sánh hơn & câu điều kiện', items: [
    ['ArrayList is faster than LinkedList for reading.', 'ArrayList is more faster than LinkedList for reading.'],
    ['If we do not use a pool, every request will open a connection.', 'If we do not use a pool, every request would opens a connection.'],
    ['Because the query is slow, we added an index.', 'Because the query is slow, so we added an index.'],
    ['I would check the logs first.', 'I would to check the logs first.'] ] },
];

/* Động từ bất quy tắc (quá khứ đơn), từ mau-cau-hoi-phong-van.md */
window.VERBS = [
  ['build', 'built', 'xây'], ['find', 'found', 'tìm ra'], ['write', 'wrote', 'viết'], ['choose', 'chose', 'chọn'],
  ['make', 'made', 'làm'], ['take', 'took', 'mất (thời gian)'], ['go', 'went', 'đi/giảm/tăng'], ['have', 'had', 'có'],
  ['know', 'knew', 'biết'], ['learn', 'learned', 'học được'], ['lead', 'led', 'dẫn dắt'], ['run', 'ran', 'chạy'],
  ['send', 'sent', 'gửi'], ['think', 'thought', 'nghĩ'], ['become', 'became', 'trở thành'], ['begin', 'began', 'bắt đầu'],
  ['fix', 'fixed', 'sửa'], ['check', 'checked', 'kiểm tra'], ['solve', 'solved', 'giải quyết'], ['reduce', 'reduced', 'giảm'],
  ['improve', 'improved', 'cải thiện'], ['deploy', 'deployed', 'triển khai'], ['see', 'saw', 'thấy'], ['get', 'got', 'nhận/được'],
  ['keep', 'kept', 'giữ'], ['say', 'said', 'nói'], ['tell', 'told', 'kể/bảo'], ['understand', 'understood', 'hiểu'],
];

/* Lỗi tiếng Anh: kiểm tra nhanh câu trả lời tự viết */
window.LINT = [
  { re: /experience about/i, msg: 'experience WITH Java (không phải about)' },
  { re: /different with/i, msg: 'different FROM (không phải with)' },
  { re: /since\s+(a|an|one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(year|month|week|day)s?/i, msg: 'since + mốc thời gian (2023); for + khoảng thời gian (two years)' },
  { re: /\bmore\s+(faster|slower|better|easier|bigger|cheaper|simpler|safer)\b/i, msg: 'so sánh hơn: faster, không phải more faster' },
  { re: /\bI\s+(very|responsible)\b/i, msg: 'thiếu động từ be: I am / I was responsible for …' },
  { re: /\b(it|this|that)\s+(very|too)\s+\w+/i, msg: 'thiếu be: It IS very …' },
  { re: /\bmany\s+(request|user|thread|query|service|message|bean|server|file|record)\b/i, msg: 'quên số nhiều: many requests / users / threads' },
  { re: /\b(service|spring|hibernate|api|server|it|jvm|kafka|redis)\s+(call|create|use|help|send|return|handle|load|store|find|take|make|need|run|keep)\b/i, msg: 'ngôi thứ ba số ít cần -s: it calls, Spring creates' },
  { re: /\bbecause\b[^.]*\bso\b/i, msg: 'không dùng cả "because … so …", chọn một' },
  { re: /\bhave\s+(used|worked|done)\b[^.]*\b(last year|ago|yesterday|in 20\d\d)\b/i, msg: 'có mốc thời gian quá khứ thì dùng quá khứ đơn (used), không dùng have used' },
  { re: /\bwould\s+to\b/i, msg: 'would + V nguyên mẫu (không có to)' },
];
window.PAST_TELL = /\b(last (project|year|month)|ago|yesterday|at that time)\b/i;
window.PRESENT_BAD = /\bI\s+(fix|build|find|check|write|use|make|take|go|have|know|choose|run|send|think|solve|add|change|turn)\b/i;

/* Câu hỏi hỏi ngược lại nhà tuyển dụng */
window.ASK_BACK = [
  'What does a typical day look like for this role?', 'What technologies does the team use?',
  'How big is the team?', 'What is the biggest challenge of this project?'
];

/* ===== Lịch 30 ngày =====
   Mỗi ngày: focus (chủ đề), lis (mục tiêu nghe), tasks (việc riêng của ngày) */
window.PLAN = (function () {
  const D = [
    ['Câu cứu nguy + Dạng 1 (định nghĩa)', 'Học 14 câu cứu nguy (Phần 1); nghe nhận dạng câu "What is …"; chép lại 1 câu giới thiệu bản thân'],
    ['Dạng 2 (so sánh) + Dạng 3 (cơ chế)', 'Học bảng so sánh hơn; câu bị động; luyện First / Then / Finally'],
    ['Dạng 4 (lý do) + từ nối', 'Học because / so that / to + V; luyện giải thích "Why do we need …?"'],
    ['Dạng 5: Have you ever …?', 'Mẫu Yes, I have + quá khứ đơn; experience WITH; for / since'],
    ['Dạng 6: Kể chuyện + động từ bất quy tắc', 'Học 16 động từ bất quy tắc; viết 1 câu chuyện STAR bằng quá khứ trong "Hồ sơ của tôi"'],
    ['Dạng 7 (giả định) + Dạng 9 (lựa chọn)', 'Luyện I would … ; It depends on …; But if …'],
    ['Ôn tuần 1 + bài kiểm tra nghe 20 câu', 'Làm lại mọi bài nghe hôm nay ở tốc độ 1x; ghi lỗi nghe vào Nhật ký'],
    ['Từ vựng Java & JVM (4.1–4.2)', 'Giải thích: JVM, GC, heap/stack, memory leak bằng khung "In simple terms …"'],
    ['Concurrency (4.3)', 'thread, race condition, deadlock, thread-safe: 3 câu giải thích'],
    ['Spring (4.4)', 'DI, bean, @Transactional, proxy: 3 câu giải thích'],
    ['Database & JPA (4.5)', 'N+1, lazy/eager, transaction, index: 3 câu giải thích'],
    ['Hiệu năng & cache (4.6)', 'latency, throughput, cache hit/miss, TTL; luyện đọc số (Phần 5)'],
    ['Messaging & Kafka (4.7)', 'partition, consumer group, retry, DLT, idempotent: 3 câu giải thích'],
    ['Ôn tuần 2: 15 câu kỹ thuật', 'Mock interview 10 câu kỹ thuật; nghe lại và sửa lỗi'],
    ['Kiến trúc & API (4.8) + Dạng 8 (thiết kế)', 'Luyện khung thiết kế: hỏi lại yêu cầu, ước lượng tải, trade-off'],
    ['Bảo mật, test, vận hành (4.9–4.10)', 'CI/CD, unit test, rollback, root cause: 3 câu giải thích'],
    ['Làm việc nhóm (4.11) + giới thiệu bản thân hoàn chỉnh', 'Viết bài giới thiệu 60–90 giây trong "Hồ sơ của tôi"; đọc to, ghi âm, lưu bản ghi'],
    ['STAR #1–2: thử thách lớn nhất / hiệu năng', 'Viết 2 câu chuyện STAR trong "Hồ sơ của tôi" (xem bài mẫu để lấy cách diễn đạt); đọc to, ghi âm, lưu bản ghi'],
    ['STAR #3–4: migration / sự cố production', 'Viết 2 câu chuyện STAR trong "Hồ sơ của tôi"; kiểm tra thì quá khứ'],
    ['STAR #5–6: xung đột / deadline / vai trò lead', 'Viết 2 câu chuyện STAR trong "Hồ sơ của tôi"; luyện câu "What was YOUR role?"; làm 5 câu Team Lead trong "Câu hỏi & đáp án"'],
    ['Ôn tuần 3 + Dạng 10 (follow-up)', 'Nghe và đáp follow-up: Can you elaborate? How exactly? Why not …?'],
    ['Kubernetes / AWS / CI-CD + đọc số liệu', 'requests/limits, EKS, auto scaling; đọc 200 ms, 5,000 TPS, p99'],
    ['AI trong phát triển + review code', 'Quy trình dùng AI có kiểm soát; câu hỏi PR 500 file'],
    ['System design: hệ thống tích điểm', 'Nói to toàn luồng booking → queue → point service → DB; trùng message'],
    ['Mock 1 (30 phút)', 'Mock 8–10 câu (bật tự lưu bản ghi); tự chấm'],
    ['Mock 2 + sửa lỗi lặp', 'Mock 10 câu; sửa các lỗi lặp trong Nhật ký'],
    ['Mock 3 (45 phút) + nghe nhanh 1.25x', 'Mock 12 câu ẩn chữ, tốc độ 1.25x; thử thêm 1 lượt "Team Lead"'],
    ['Hỏi ngược nhà tuyển dụng + lương + câu cuối', 'Chọn 3 trong 14 câu hỏi ngược (xem "Câu hỏi & đáp án"); luyện thương lượng: I am looking for …'],
    ['Mock đầy đủ 45 phút + nghe lại bản ghi', 'Mock 15 câu; vào "Bản ghi âm" nghe lại và so với các bản ghi tuần 1, ghi 3 điểm cần sửa'],
    ['Tổng ôn, nghỉ ngơi, chuẩn bị thiết bị', 'Ôn thẻ khó; kiểm tra mic, mạng, phần mềm họp; ngủ đủ'],
  ];
  return D.map((d, i) => {
    const day = i + 1, w = Math.ceil(day / 7 > 4 ? 4 : day / 7);
    const g = day <= 7 ? { type: 20, dict: 10, gist: 5, shadow: 10, vocab: 25, speak: 2, mock: 0 }
      : day <= 14 ? { type: 10, dict: 8, gist: 6, shadow: 8, vocab: 30, speak: 3, mock: 0 }
      : day <= 21 ? { type: 8, dict: 6, gist: 6, shadow: 8, vocab: 30, speak: 4, mock: day % 7 === 0 ? 1 : 0 }
      : { type: 8, dict: 5, gist: 6, shadow: 6, vocab: 25, speak: 3, mock: 1 };
    return { day, week: day <= 7 ? 1 : day <= 14 ? 2 : day <= 21 ? 3 : 4, focus: d[0], note: d[1], goals: g };
  });
})();

window.WEEKS = {
  1: { t: 'Tuần 1: Nghe + nền tảng', m: 'Nhận đúng dạng ≥80% câu hỏi nghe 1 lần; tự giới thiệu 1 phút không đọc giấy.' },
  2: { t: 'Tuần 2: Giải thích kỹ thuật', m: '15 câu kỹ thuật, mỗi câu 4–6 câu tiếng Anh, dùng khung In simple terms … For example …' },
  3: { t: 'Tuần 3: Câu hỏi Team Lead (STAR)', m: '8–10 câu chuyện thật bằng quá khứ đơn, có số liệu bạn tự điền.' },
  4: { t: 'Tuần 4: Mock như thật', m: '3–4 buổi mock 45 phút, ghi âm và nghe lại.' },
};

window.STAR_PROMPTS = [
  'Dự án thử thách nhất (tải cao / throughput cao)', 'Một lần sửa bug production khó', 'Một vấn đề hiệu năng đã giải quyết',
  'Migration (Spring Boot 2 → 3 / legacy → microservices)', 'Xung đột với đồng đội hoặc với lead', 'Một deadline gấp / bị trễ',
  'Dẫn dắt team / chia việc', 'Cải thiện quy trình (CI/CD, test, review)', 'Một quyết định kỹ thuật bạn phải đánh đổi',
  'Một lần bạn sai và học được gì',
];

/* ===== Nối âm, rút gọn, viết tắt ===== */
window.TIPS = [
  { t: '1. Nối âm: phụ âm cuối + nguyên âm đầu', body: 'Khi từ trước kết thúc bằng phụ âm và từ sau bắt đầu bằng nguyên âm, hai từ dính liền thành một. Người nghe A2 thường tưởng đó là một từ lạ. Hãy nghe theo cụm, đừng cố tách từng từ.',
    ex: [['pick it up', 'pi-ki-tup', 'nhặt lên'], ['turn it off', 'tur-ni-toff', 'tắt đi'], ['check it out', 'che-ki-tout', 'xem thử'], ['what about', 'wha-tabout', 'còn … thì sao'], ['look at it', 'loo-ka-tit', 'nhìn nó'], ['an apple', 'a-napple', 'một quả táo'], ['Can I ask?', 'ca-nai ask', 'Tôi hỏi được không?']] },
  { t: '2. Rút gọn "gonna, wanna, gotta…"', body: 'Người bản xứ nói nhanh sẽ gộp hai từ thành một. Bạn không cần tự nói như vậy khi phỏng vấn, nhưng PHẢI nghe ra.',
    ex: [['going to', 'gonna', 'sắp, sẽ'], ['want to', 'wanna', 'muốn'], ['have to', 'hafta', 'phải'], ['got to', 'gotta', 'phải'], ['kind of', 'kinda', 'hơi, khá'], ['sort of', 'sorta', 'hơi'], ['a lot of', 'a lotta', 'nhiều'], ['out of', 'outta', 'hết, ra khỏi'], ['let me', 'lemme', 'để tôi'], ['give me', 'gimme', 'cho tôi'], ['don\'t know', 'dunno', 'không biết'], ['because', '\'cause', 'bởi vì'], ['should have', 'shoulda', 'lẽ ra đã'], ['would have', 'woulda', 'đã (giả định)'], ['could have', 'coulda', 'đã có thể']] },
  { t: '3. Câu hỏi bị "nuốt": Did you / What do you…', body: 'Câu hỏi phỏng vấn mở đầu bằng các cụm này gần như luôn bị đọc nhanh. Nghe 2–3 âm đầu là bạn biết dạng câu hỏi. Đây là chỗ A2 hay hụt nhất.',
    ex: [['What do you mean?', 'whaddaya mean', 'Ý bạn là gì?'], ['Did you use Kafka?', 'didja use Kafka', 'Bạn có dùng Kafka không?'], ['Could you explain?', 'couldja explain', 'Bạn giải thích được không?'], ['Would you choose Redis?', 'wouldja choose Redis', 'Bạn có chọn Redis không?'], ['Have you ever used it?', 'havya ever used it', 'Bạn từng dùng chưa?'], ['What are you working on?', 'whatcha working on', 'Bạn đang làm gì?'], ['Where did you work?', 'wheredja work', 'Bạn làm ở đâu?'], ['Do you want to start?', 'dya wanna start', 'Bắt đầu nhé?'], ['Why don\'t we use a cache?', 'whydoncha use a cache', 'Sao ta không dùng cache?'], ['How do you handle it?', 'howdaya handle it', 'Bạn xử lý thế nào?']] },
  { t: '4. Viết tắt có dấu nháy (contractions)', body: 'Dấu nháy thay cho chữ bị bỏ. Cần nhớ: \'s có thể là is hoặc has; \'d có thể là would hoặc had. Phân biệt can và can\'t: can đọc yếu /kən/, can\'t đọc mạnh /kænt/, nên hãy nghe cả ngữ cảnh.',
    ex: [['I\'m / I\'ve / I\'ll / I\'d', 'I am / I have / I will / I would', 'tôi là / đã / sẽ / sẽ'], ['it\'s / that\'s / there\'s', 'it is / that is / there is', 'nó là / đó là / có'], ['don\'t / doesn\'t / didn\'t', 'do not / does not / did not', 'không'], ['can\'t / won\'t / wouldn\'t', 'cannot / will not / would not', 'không thể / sẽ không'], ['we\'re / they\'re / you\'re', 'we are / they are / you are', 'chúng tôi là…'], ['I can do it', 'ai kn doo it (yếu)', 'tôi làm được'], ['I can\'t do it', 'ai CANT doo it (mạnh)', 'tôi không làm được']] },
  { t: '5. Từ yếu: to, of, for, and, a, the', body: 'Từ chức năng (to, of, for, and, a, the, can, at) đọc lướt và nhẹ. Từ khóa (động từ, danh từ, số) mới được nhấn. Mẹo nghe: bắt từ khóa, đoán phần còn lại bằng ngữ cảnh.',
    ex: [['to', '/tə/', 'đến, để'], ['of', '/əv/ (a cup of tea → a cuppa tea)', 'của'], ['for', '/fər/', 'cho'], ['and', '/ən/ hoặc \'n\' (Java and Spring → Java\'n Spring)', 'và'], ['can', '/kən/', 'có thể'], ['at', '/ət/', 'ở, tại'], ['a lot of requests', 'a LOTTa REquests', 'nhiều request']] },
  { t: '6. Âm /t/ biến đổi', body: 'Trong tiếng Anh Mỹ, /t/ giữa hai nguyên âm nghe như /d/ nhanh (flap). /t/ cuối từ trước phụ âm thường rơi mất. Vì vậy water nghe gần như "wawder", don\'t know nghe như "doe-no".',
    ex: [['water', 'wawder', 'nước'], ['better', 'bedder', 'tốt hơn'], ['a lot of', 'a lodda', 'nhiều'], ['don\'t know', 'doe no', 'không biết'], ['next day', 'nex day', 'ngày hôm sau'], ['last time', 'las time', 'lần trước'], ['internet', 'inner-net', 'mạng'], ['button', 'bu\'n (nuốt t)', 'nút']] },
  { t: '7. Âm đệm khi nối: /j/ và /w/', body: 'Khi hai từ nối với nhau, giữa chúng có thể chen thêm âm y hoặc w. Riêng "d/t + you" biến thành âm "ch/j": did you → didja, meet you → meetcha.',
    ex: [['do it', 'doo-w-it', 'làm nó'], ['I am', 'I-y-am', 'tôi là'], ['did you', 'didja', 'bạn đã…'], ['meet you', 'meetcha', 'gặp bạn'], ['Nice to meet you', 'nice ta meetcha', 'Rất vui được gặp'], ['got you', 'gotcha', 'hiểu rồi']] },
  { t: '8. Nhịp: nhấn vài từ, lướt các từ còn lại', body: 'Tiếng Anh có nhịp theo từ được nhấn. Một câu dài vẫn có thể nghe ngắn, vì các từ không nhấn bị nén lại. Đừng hoảng khi nghe như "một dòng" liền. Hãy tìm từ được nhấn mạnh nhất (to, rõ, cao giọng).',
    ex: [['What\'s the DIFference between an INterface and an abSTRACT class?', 'chỉ 4 từ được nhấn: DIFference, INterface, abSTRACT, class', 'khác nhau giữa interface và abstract class'], ['I FIXED it by ADDing an INdex.', 'nhấn FIXED, ADDing, INdex', 'tôi sửa bằng cách thêm index']] },
  { t: '9. 7 mẹo luyện nghe câu nói nhanh', body: '(1) Nghe theo cụm 3–4 từ, đừng cố bắt từng từ. (2) Nghe ở 0.8x trước, rồi 1x, rồi 1.25x. (3) Làm dictation mỗi ngày, rồi xem chỗ bạn nghe sai đều là cụm rút gọn nào. (4) Nhại theo (shadowing) để tai và miệng quen nhịp. (5) Học thuộc các cụm trong trang này, vì chúng lặp lại liên tục. (6) Đoán từ ngữ cảnh: phỏng vấn Java nên từ khóa sẽ là Spring, Kafka, thread… (7) Không hiểu thì hỏi: "Sorry, could you say that again?" Đó là kỹ năng, không phải thất bại.', ex: [] },
];

/* full = câu đầy đủ (gõ lại); spoken = cách nói nhanh; vi = nghĩa */
window.CONNECT = [
  { full: 'What do you mean by that?', spoken: 'whaddaya mean by that', vi: 'Ý bạn là gì?' },
  { full: 'Could you say that again, please?', spoken: 'couldja say that again please', vi: 'Bạn nhắc lại được không?' },
  { full: 'Did you use Kafka in production?', spoken: 'didja use Kafka in production', vi: 'Bạn có dùng Kafka ở production không?' },
  { full: 'Have you ever worked with Docker?', spoken: 'havya ever worked with Docker', vi: 'Bạn từng dùng Docker chưa?' },
  { full: 'What would you do if the API is slow?', spoken: 'whuddia do if the API is slow', vi: 'Nếu API chậm bạn sẽ làm gì?' },
  { full: 'Tell me about a time you fixed a bug.', spoken: 'tellme-about a time ya fixed a bug', vi: 'Kể về một lần bạn sửa bug.' },
  { full: 'I am going to check the logs.', spoken: 'I\'m gonna check the logs', vi: 'Tôi sẽ kiểm tra log.' },
  { full: 'I want to explain it step by step.', spoken: 'I wanna explain it step by step', vi: 'Tôi muốn giải thích từng bước.' },
  { full: 'We have to handle errors in one place.', spoken: 'we hafta handle errors in one place', vi: 'Chúng tôi phải xử lý lỗi ở một chỗ.' },
  { full: 'Let me think for a moment.', spoken: 'lemme think for a moment', vi: 'Để tôi nghĩ một chút.' },
  { full: 'I do not know the exact answer.', spoken: 'I dunno the exact answer', vi: 'Tôi không biết chính xác.' },
  { full: 'It is kind of slow.', spoken: 'it\'s kinda slow', vi: 'Nó hơi chậm.' },
  { full: 'I would have used Redis.', spoken: 'I woulda used Redis', vi: 'Lẽ ra tôi đã dùng Redis.' },
  { full: 'What are you working on now?', spoken: 'whatcha working on now', vi: 'Bây giờ bạn đang làm gì?' },
  { full: 'Can I ask a question?', spoken: 'canai ask a question', vi: 'Tôi hỏi một câu được không?' },
  { full: 'Do you want to start now?', spoken: 'dya wanna start now', vi: 'Bạn muốn bắt đầu bây giờ không?' },
  { full: 'How long have you worked with Java?', spoken: 'how long\'ve ya worked with Java', vi: 'Bạn dùng Java bao lâu rồi?' },
  { full: 'Where did you work before?', spoken: 'wheredja work before', vi: 'Trước đây bạn làm ở đâu?' },
  { full: 'Nice to meet you.', spoken: 'nice ta meetcha', vi: 'Rất vui được gặp bạn.' },
  { full: 'A lot of requests came in at the same time.', spoken: 'a lotta requests came in at the same time', vi: 'Nhiều request đến cùng lúc.' },
  { full: 'We need to find out the root cause.', spoken: 'we need ta find out the root cause', vi: 'Chúng tôi cần tìm nguyên nhân gốc.' },
  { full: 'Why do not we use a cache?', spoken: 'whydoncha use a cache', vi: 'Sao ta không dùng cache?' },
  { full: 'Could you give me an example?', spoken: 'couldja gimme an example', vi: 'Bạn cho tôi một ví dụ được không?' },
  { full: 'What kind of tests did you write?', spoken: 'what kinda tests didja write', vi: 'Bạn đã viết loại test nào?' },
  { full: 'How did you find out the problem?', spoken: 'how didja find out the problem', vi: 'Bạn tìm ra vấn đề thế nào?' },
  { full: 'Would you choose Kafka or RabbitMQ?', spoken: 'wouldja choose Kafka or RabbitMQ', vi: 'Bạn sẽ chọn Kafka hay RabbitMQ?' },
  { full: 'What was your role in the project?', spoken: 'whuzyer role in the project', vi: 'Vai trò của bạn trong dự án là gì?' },
  { full: 'Can you walk me through it?', spoken: 'kenya walk me through it', vi: 'Bạn dẫn tôi đi qua từng bước được không?' },
  { full: 'I think it depends on the load.', spoken: 'I think it depends on the load', vi: 'Tôi nghĩ còn tùy vào tải.' },
  { full: 'Do you have any questions for us?', spoken: 'dya have any questions for us', vi: 'Bạn có câu hỏi nào cho chúng tôi không?' },
  { full: 'Thank you for your time.', spoken: 'thank you fer yer time', vi: 'Cảm ơn bạn đã dành thời gian.' },
];

/* Viết tắt hay gặp trong công việc IT, chat, email, họp */
window.ABBR = [
  ['ASAP', 'as soon as possible', 'càng sớm càng tốt'], ['FYI', 'for your information', 'để bạn biết'], ['BTW', 'by the way', 'nhân tiện'],
  ['IMO', 'in my opinion', 'theo ý tôi'], ['AFAIK', 'as far as I know', 'theo tôi biết'], ['IIRC', 'if I remember correctly', 'nếu tôi nhớ đúng'],
  ['TBD', 'to be decided', 'chưa quyết định'], ['TBC', 'to be confirmed', 'chờ xác nhận'], ['ETA', 'estimated time of arrival (dự kiến xong)', 'thời gian dự kiến hoàn thành'],
  ['EOD', 'end of day', 'cuối ngày làm việc'], ['OOO', 'out of office', 'không có mặt ở văn phòng'], ['WIP', 'work in progress', 'đang làm dở'],
  ['LGTM', 'looks good to me', 'tôi thấy ổn (khi review code)'], ['PR', 'pull request', 'yêu cầu merge code'], ['NP', 'no problem', 'không sao'],
  ['TL;DR', 'too long; didn\'t read', 'tóm tắt ngắn'], ['FWIW', 'for what it\'s worth', 'tham khảo thôi'], ['ICYMI', 'in case you missed it', 'phòng khi bạn bỏ lỡ'],
  ['RCA', 'root cause analysis', 'phân tích nguyên nhân gốc'], ['SLA', 'service level agreement', 'cam kết mức dịch vụ'], ['POC', 'proof of concept', 'bản thử nghiệm chứng minh ý tưởng'],
  ['MVP', 'minimum viable product', 'sản phẩm tối thiểu để ra thị trường'], ['TDD', 'test-driven development', 'phát triển hướng kiểm thử'], ['CI/CD', 'continuous integration / continuous delivery', 'tích hợp và triển khai liên tục'],
  ['1:1', 'one-on-one meeting', 'cuộc họp riêng 1 kèm 1'], ['PTO', 'paid time off', 'ngày nghỉ có lương'], ['KPI', 'key performance indicator', 'chỉ số đánh giá hiệu quả'],
  ['TPS', 'transactions per second', 'số giao dịch mỗi giây'], ['p99', '99th percentile latency', '99% request nhanh hơn mức này'], ['DLT', 'dead-letter topic', 'topic chứa message lỗi'],
  ['SOP', 'standard operating procedure', 'quy trình chuẩn'], ['WFH', 'work from home', 'làm việc tại nhà'],
];

/* gắn thêm mục tiêu "nối âm" vào mỗi ngày */
window.PLAN.forEach(d => { d.goals.link = d.day <= 14 ? 5 : 3; });

/* ===== Kỹ năng nói rõ: tự chấm bản ghi + bài đánh dấu ngắt nghỉ / nhấn từ ===== */
window.SC_ITEMS = [
  { k: 'pace', t: 'Tốc độ', opts: ['Quá nhanh, nuốt âm', 'Hơi nhanh ở vài chỗ', 'Vừa phải, nghe rõ từng từ'], fix: 'Đọc lại và cố nói chậm hơn khoảng 20%. Từ khóa phải rõ, từ nhỏ (to, of, the) lướt nhẹ.' },
  { k: 'pause', t: 'Ngắt nghỉ', opts: ['Nói một hơi', 'Có ngắt nhưng chưa đúng chỗ', 'Ngắt trước và sau ý quan trọng'], fix: 'Chèn dấu | vào bài: sau mỗi ý và trước con số/kết quả. Nghỉ khoảng 1 giây rồi mới nói tiếp.' },
  { k: 'stress', t: 'Nhấn từ khóa', opts: ['Đều đều, không nhấn', 'Nhấn vài từ', 'Nhấn rõ số, tên, kết quả'], fix: 'Gạch chân 1–2 từ mỗi câu (số liệu, tên công nghệ, động từ chính) và đọc to, cao giọng hơn ở đó.' },
  { k: 'struct', t: 'Cấu trúc: kết luận → lý do → ví dụ', opts: ['Không có thứ tự rõ', 'Thiếu một phần', 'Đủ cả ba phần, kết luận nói trước'], fix: 'Câu đầu tiên phải là kết luận (Yes / The main difference is / I would choose). Sau đó mới nói Because … và For example … .' },
];

/* Cú pháp: *từ* = nhấn mạnh, | = ngắt nghỉ ngắn */
window.DELIV = [
  { tag: 'Tự giới thiệu', s: 'I am a *Java* developer | with *eight years* of experience. | In my last project, | I led a team of *six* engineers.', vi: 'Tôi là lập trình viên Java với tám năm kinh nghiệm. Trong dự án gần nhất, tôi dẫn dắt một team sáu kỹ sư.' },
  { tag: 'Định nghĩa', s: 'A *bean* is an object | that *Spring* creates and manages. | We use it | to avoid creating objects *by hand*.', vi: 'Bean là một đối tượng mà Spring tạo ra và quản lý. Chúng ta dùng nó để không phải tạo đối tượng bằng tay.' },
  { tag: 'So sánh', s: 'The main *difference* is this. | An *interface* defines what to do, | while an *abstract class* can also share code.', vi: 'Điểm khác biệt chính là thế này. Interface định nghĩa việc cần làm, còn abstract class có thể chia sẻ cả code.' },
  { tag: 'Lý do', s: 'The service was *slow* | because every request called the database *twice*. | So I added a *cache*.', vi: 'Dịch vụ bị chậm vì mỗi request gọi database hai lần. Vì vậy tôi thêm cache.' },
  { tag: 'Kết quả (STAR)', s: 'After that, | the response time went *down* | from *800* milliseconds | to *200* milliseconds.', vi: 'Sau đó, thời gian phản hồi giảm từ 800 mili giây xuống 200 mili giây.' },
  { tag: 'Xử lý sự cố', s: 'First, I would check the *logs*. | Then, I would look at the *database*. | If it is the query, | I would add an *index*.', vi: 'Trước tiên, tôi sẽ kiểm tra log. Sau đó, tôi sẽ xem database. Nếu là do câu truy vấn, tôi sẽ thêm index.' },
  { tag: 'Lựa chọn', s: 'I would choose *Kafka*, | because we need *high throughput*. | But if the load is small, | I would choose *RabbitMQ*.', vi: 'Tôi sẽ chọn Kafka, vì chúng ta cần thông lượng cao. Nhưng nếu tải nhỏ, tôi sẽ chọn RabbitMQ.' },
  { tag: 'Kết luận → lý do → ví dụ', s: 'Yes, I *recommend* caching. | The reason is *speed*. | For example, | our *p99* dropped by *half*.', vi: 'Có, tôi khuyên dùng cache. Lý do là tốc độ. Ví dụ, p99 của chúng tôi giảm một nửa.' },
  { tag: 'Con số', s: 'We handled *five thousand* requests per second | with *two* servers.', vi: 'Chúng tôi xử lý năm nghìn request mỗi giây với hai server.' },
  { tag: 'Phong cách lãnh đạo', s: 'As a lead, | I set *clear goals*, | I give *feedback* often, | and I *trust* my team.', vi: 'Là người dẫn dắt, tôi đặt mục tiêu rõ ràng, thường xuyên đưa phản hồi và tin tưởng team của mình.' },
  { tag: 'Xin nhắc lại', s: 'Sorry, | could you *repeat* that, | please?', vi: 'Xin lỗi, bạn nhắc lại giúp tôi được không?' },
  { tag: 'Câu câu giờ', s: 'That is a *good* question. | Let me *think* | for a moment.', vi: 'Tôi là lập trình viên Java với tám năm kinh nghiệm. Trong dự án gần nhất, tôi dẫn dắt một team sáu kỹ sư.', vi: 'Đó là một câu hỏi hay. Để tôi nghĩ một chút.' },
];

/* Mỗi tuần một trọng tâm nói rõ, gắn vào việc riêng của từng ngày */
(function () {
  const F = { 1: 'Nói rõ tuần 1: tốc độ và ngắt nghỉ (trang "Ngắt nghỉ & nhấn từ", làm 3 câu rồi tự chấm 1 bản ghi)', 2: 'Nói rõ tuần 2: nhấn từ khóa (số, tên, kết quả); tự chấm 1 bản ghi', 3: 'Nói rõ tuần 3: trả lời theo thứ tự kết luận → lý do → ví dụ; tự chấm 1 bản ghi', 4: 'Nói rõ tuần 4: giữ cả 4 tiêu chí khi mock; tự chấm mỗi câu mock' };
  window.PLAN.forEach(d => { d.speakNote = F[d.week]; });
  window.WEEKS[1].m += ' Tự chấm tốc độ và ngắt nghỉ đạt từ 2/3 trở lên.';
  window.WEEKS[2].m += ' Nhấn rõ từ khóa, tự chấm đạt từ 2/3.';
  window.WEEKS[3].m += ' Mỗi câu trả lời theo thứ tự kết luận → lý do → ví dụ.';
  window.WEEKS[4].m += ' Cả 4 tiêu chí tự chấm đạt trung bình từ 2,5/3.';
})();

/* Giải thích cấu trúc cho từng câu trong DELIV (cùng thứ tự): khuôn câu, cụm từ, ghi chú */
window.DELIV_ST = [
  { tpl: 'I am a + nghề | with + số năm + of experience. | In my last project, I + động từ quá khứ …', parts: [['I am a Java developer', 'Tôi là lập trình viên Java'], ['with eight years of experience', 'với tám năm kinh nghiệm'], ['In my last project', 'Trong dự án gần nhất'], ['I led a team of six engineers', 'Tôi dẫn dắt một team sáu kỹ sư']], note: '"with + thời gian + of experience" là cách nói kinh nghiệm. Kể dự án đã xong thì dùng quá khứ đơn: led (không phải lead). "a team of + số + danh từ số nhiều".' },
  { tpl: 'A + danh từ + is + một thứ + that + động từ. We use it to + động từ.', parts: [['is an object', 'là một đối tượng'], ['that Spring creates and manages', 'mà Spring tạo ra và quản lý (that = mệnh đề bổ nghĩa cho object)'], ['We use it to avoid …', 'Chúng ta dùng nó để tránh …'], ['by hand', 'bằng tay, thủ công']], note: 'Mẫu định nghĩa: "X is a … that …". Nhớ -s ngôi thứ ba: creates, manages. "to + động từ" chỉ mục đích; "avoid + V-ing" (avoid creating).' },
  { tpl: 'The main difference is … | A + V, while B + V.', parts: [['The main difference is this', 'Điểm khác biệt chính là thế này'], ['defines what to do', 'định nghĩa việc cần làm'], ['while', 'trong khi (đối chiếu hai vế)'], ['can also share code', 'cũng có thể chia sẻ code']], note: 'Mẫu so sánh: nêu kết luận trước ("The main difference is…"), rồi "A …, while B …". Động từ ngôi thứ ba: defines. Sau "can" dùng động từ nguyên mẫu: can share.' },
  { tpl: 'Kết quả + because + nguyên nhân. | So + hành động.', parts: [['The service was slow', 'Dịch vụ bị chậm (quá khứ của is → was)'], ['because every request called the database twice', 'vì mỗi request gọi database hai lần'], ['So I added a cache', 'Vì vậy tôi thêm cache']], note: 'because + mệnh đề đầy đủ (có chủ ngữ và động từ). "twice" = hai lần. "So" mở đầu câu nghĩa là "vì vậy". Cả ba câu dùng quá khứ đơn: was, called, added.' },
  { tpl: 'After that, + S + went down/up + from + số + to + số.', parts: [['After that', 'Sau đó'], ['the response time went down', 'thời gian phản hồi giảm xuống'], ['from 800 milliseconds', 'từ 800 mili giây'], ['to 200 milliseconds', 'xuống 200 mili giây']], note: '"went down/up from A to B" là mẫu nói kết quả có số liệu (phần R trong STAR). go → went (bất quy tắc). Đọc số rõ và nhấn hai con số.' },
  { tpl: 'First, I would + V. | Then, I would + V. | If + S + V, I would + V.', parts: [['First / Then', 'Trước tiên / Sau đó'], ['I would check the logs', 'Tôi sẽ kiểm tra log'], ['If it is the query', 'Nếu là do câu truy vấn'], ['I would add an index', 'Tôi sẽ thêm index']], note: 'Trả lời câu giả định: "I would + động từ nguyên mẫu". Dùng First / Then để người nghe theo dõi thứ tự. "If + hiện tại đơn, I would …" nêu điều kiện.' },
  { tpl: 'I would choose A, because + lý do. | But if + điều kiện, I would choose B.', parts: [['I would choose Kafka', 'Tôi sẽ chọn Kafka (kết luận trước)'], ['because we need high throughput', 'vì chúng ta cần thông lượng cao'], ['But if the load is small', 'Nhưng nếu tải nhỏ'], ['I would choose RabbitMQ', 'tôi sẽ chọn RabbitMQ']], note: 'Mẫu chọn lựa: kết luận → lý do → điều kiện đổi ý. Câu trả lời luôn có "But if …" cho thấy bạn hiểu trade-off. Không dùng "because … so …" cùng lúc.' },
  { tpl: 'Yes, I + động từ. | The reason is + lý do. | For example, + ví dụ.', parts: [['Yes, I recommend caching', 'Có, tôi khuyên dùng cache (kết luận)'], ['The reason is speed', 'Lý do là tốc độ'], ['For example', 'Ví dụ'], ['our p99 dropped by half', 'p99 của chúng tôi giảm một nửa']], note: 'Đây là khung chung: kết luận → lý do → ví dụ. "drop by half" = giảm một nửa; drop → dropped (quá khứ). "recommend + V-ing".' },
  { tpl: 'We handled + số + requests per second | with + số + servers.', parts: [['We handled', 'Chúng tôi xử lý (handle → handled)'], ['five thousand requests per second', 'năm nghìn request mỗi giây'], ['with two servers', 'với hai server']], note: '"per second" = mỗi giây. "with + danh từ" nói phương tiện/nguồn lực. Con số là từ khóa: nói chậm và nhấn: FIVE THOUsand.' },
  { tpl: 'As a lead, | I + V, | I + V, | and I + V.', parts: [['As a lead', 'Với vai trò người dẫn dắt'], ['I set clear goals', 'Tôi đặt mục tiêu rõ ràng'], ['I give feedback often', 'Tôi thường xuyên đưa phản hồi'], ['I trust my team', 'Tôi tin tưởng team của mình']], note: '"As a + vai trò" = với tư cách là. Liệt kê 3 ý: ngắt nghỉ sau mỗi ý và đặt "and" trước ý cuối. Hiện tại đơn vì nói thói quen: set, give, trust. set là bất quy tắc, không đổi.' },
  { tpl: 'Sorry, | could you + V, please?', parts: [['Sorry', 'Xin lỗi (mở lời lịch sự)'], ['could you repeat that', 'bạn nhắc lại điều đó được không'], ['please', 'làm ơn']], note: '"Could you + động từ nguyên mẫu …?" là cách nhờ lịch sự. Không hiểu thì hỏi lại, đó là kỹ năng, không phải thất bại.' },
  { tpl: 'That is a good question. | Let me + V + for a moment.', parts: [['That is a good question', 'Đó là một câu hỏi hay (câu giờ)'], ['Let me think', 'Để tôi nghĩ'], ['for a moment', 'một chút, một lát']], note: '"Let me + động từ nguyên mẫu" = để tôi … Dùng khi cần thời gian suy nghĩ thay vì im lặng. Nói chậm và ngắt nghỉ ở dấu |.' },
];

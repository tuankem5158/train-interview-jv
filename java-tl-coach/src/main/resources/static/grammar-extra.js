/* Ngữ pháp mở rộng: các thì hay dùng, mẫu câu giới thiệu theo thì, giới từ, tính từ + bài tập chọn đáp án.
   Định dạng bài tập: { s: câu có ___, o: [các lựa chọn], a: chỉ số đáp án đúng, n: giải thích ngắn }. */

/* ============ CÁC THÌ HAY DÙNG KHI PHỎNG VẤN ============ */
window.TENSES = [
  { id: 'ps', name: 'Hiện tại đơn', en: 'Present simple', form: 'I / you / we / they + V      He / she / it / Spring + V-s',
    use: ['Giải thích khái niệm, cách một thứ hoạt động (What is…? How does…?)', 'Công việc, thói quen, sự thật hiện tại', 'Giới thiệu: tên, công việc hiện tại, công nghệ chính'],
    signal: 'always, usually, often, every day, mainly, generally',
    ex: [['Dependency injection gives an object the things it needs.', 'Giải thích khái niệm'], ['Spring creates the bean and injects it.', 'Cơ chế (nhớ -s)'], ['I work as a team lead at an outsourcing company.', 'Công việc hiện tại'], ['We do not use microservices in this project.', 'Phủ định: do not / does not + V']],
    trap: 'Ngôi thứ ba số ít phải có -s: it helps, the service calls. Phủ định: it does not help (không thêm -s sau does).' },
  { id: 'pas', name: 'Quá khứ đơn', en: 'Past simple', form: 'V-ed  hoặc  động từ bất quy tắc (built, found, went)   Phủ định: did not + V',
    use: ['KỂ CHUYỆN: dự án, bug, sự cố, xung đột, deadline (câu hỏi "Tell me about a time…")', 'Việc đã xong, có mốc thời gian rõ: last year, in 2022, two years ago', 'Dùng cho Situation / Action / Result trong STAR'],
    signal: 'last year, ago, yesterday, in 2022, at that time, then, after that',
    ex: [['Last year, our API became very slow.', 'Bối cảnh (Situation)'], ['I checked the logs and found a slow query.', 'Hành động (Action)'], ['We added an index and fixed the problem in two hours.', 'Hành động + kết quả'], ['I did not know the reason at first.', 'Phủ định: did not + V']],
    trap: 'Kể chuyện mà dùng hiện tại ("I fix the bug") là lỗi phổ biến nhất. Sau did / did not, động từ về nguyên mẫu: I did not know (không phải knew).' },
  { id: 'pp', name: 'Hiện tại hoàn thành', en: 'Present perfect', form: 'have / has + V3 (worked, built, led, been)',
    use: ['KINH NGHIỆM: "Have you ever…?", "I have worked with…"', 'Việc bắt đầu trong quá khứ và còn liên quan đến bây giờ (for / since)', 'Giới thiệu: số năm kinh nghiệm'],
    signal: 'for + khoảng thời gian, since + mốc thời gian, ever, never, already, so far, recently',
    ex: [['I have worked with Java for ten years.', 'for + khoảng thời gian'], ['I have led a team of six people since 2021.', 'since + mốc thời gian'], ['Have you ever worked with Kafka?', 'Câu hỏi kinh nghiệm'], ['I have never used Kubernetes in production.', 'Chưa từng làm']],
    trap: 'KHÔNG dùng với mốc quá khứ cụ thể: "I have used Redis last year" sai, phải nói "I used Redis last year". Câu trả lời "Yes, I have." rồi chuyển sang quá khứ đơn để kể chi tiết.' },
  { id: 'pc', name: 'Hiện tại tiếp diễn', en: 'Present continuous', form: 'am / is / are + V-ing',
    use: ['Việc đang làm lúc này, hoặc giai đoạn hiện tại: "I am working on…"', 'Điều đang học, đang cải thiện', 'Kế hoạch gần: "We are planning to…"'],
    signal: 'now, currently, at the moment, these days, this year',
    ex: [['Currently, I am leading a team of six people.', 'Vai trò hiện tại'], ['We are using Docker for local development.', 'Đang dùng'], ['I am learning Kubernetes these days.', 'Đang học'], ['We are migrating the system to AWS this year.', 'Dự án đang diễn ra']],
    trap: 'Đừng quên động từ be: "We using Docker" sai, phải là "We are using Docker". Không dùng cho trạng thái: "I know" (không nói "I am knowing").' },
  { id: 'pac', name: 'Quá khứ tiếp diễn', en: 'Past continuous', form: 'was / were + V-ing',
    use: ['Mô tả bối cảnh lúc sự việc xảy ra, thường đi với when / while', 'Hay dùng ở phần Situation của STAR'],
    signal: 'when, while, at that time, at 2 a.m.',
    ex: [['We were running a big sale when the database went down.', 'Bối cảnh + sự cố'], ['I was checking the logs when I saw the error.', 'Đang làm thì phát hiện'], ['The team was working under a tight deadline.', 'Mô tả tình huống'], ['While we were deploying, the service stopped.', 'while + việc đang làm']],
    trap: 'Việc chính xảy ra chen vào dùng quá khứ đơn (went down, saw), còn việc nền dùng quá khứ tiếp diễn (were running, was checking).' },
  { id: 'fut', name: 'Tương lai (will / going to)', en: 'Future', form: 'will + V      am / is / are going to + V',
    use: ['will: quyết định ngay lúc nói, dự đoán, lời hứa, câu trả lời tình huống', 'going to / be planning to: kế hoạch đã có', 'Mục tiêu 3 năm, kế hoạch học tập'],
    signal: 'tomorrow, next year, in three years, soon',
    ex: [['In three years, I want to be a strong technical leader.', 'Mục tiêu (want to)'], ['I am going to learn more about system design.', 'Kế hoạch đã có'], ['I will check the logs first and then call the team.', 'Trả lời tình huống'], ['If the service goes down, we will switch to the replica.', 'Điều kiện loại 1']],
    trap: 'Sau will không thêm to: "I will to check" sai. Trong mệnh đề if dùng hiện tại đơn: "If it goes down, we will…" (không nói "If it will go down").' },
  { id: 'mod', name: 'Would / could / should + câu điều kiện', en: 'Modals and conditionals', form: 'would / could / should + V      If + hiện tại đơn, will + V      If + quá khứ đơn, would + V',
    use: ['Câu hỏi giả định: "What would you do if…?"', 'Đề xuất lịch sự, đưa lựa chọn: "We could use a cache."', 'Nói về thứ có thể xảy ra (loại 1) hoặc tưởng tượng (loại 2)'],
    signal: 'if, suppose, imagine, what if',
    ex: [['I would check the logs first.', 'Trả lời câu hỏi giả định'], ['If the database goes down, I would switch to the replica.', 'Lịch sự, an toàn khi phỏng vấn'], ['We could add a cache to reduce the load.', 'Đề xuất lựa chọn'], ['You should always review the code before the release.', 'Lời khuyên']],
    trap: 'would + V nguyên mẫu (không có to): "I would check", không phải "I would to check". Không dùng would ở mệnh đề if: "If we had more time, we would…" (không "If we would have…").' },
  { id: 'pf', name: 'Quá khứ hoàn thành (ít dùng)', en: 'Past perfect', form: 'had + V3',
    use: ['Việc xảy ra TRƯỚC một việc khác trong quá khứ', 'Chỉ cần nhận ra khi nghe; khi nói có thể dùng quá khứ đơn + after / before'],
    signal: 'before, after, by the time, already',
    ex: [['When I joined, the team had already started the project.', 'Việc xảy ra trước'], ['We had tested everything before we released it.', 'Đã test xong trước khi release']],
    trap: 'Nếu chưa chắc, hãy tách thành hai câu quá khứ đơn: "First, we tested everything. Then we released it." Nghe tự nhiên và đúng.' },
];

/* ============ MẪU CÂU GIỚI THIỆU BẢN THÂN THEO THÌ ============ */
window.INTRO_PATTERNS = [
  { t: 'ps', title: 'Tên, công việc, công nghệ hiện tại (hiện tại đơn)', pats: [
    ['My name is … and I am a Java developer.', 'Tôi tên là … và là lập trình viên Java.'],
    ['I work as a team lead at …', 'Tôi làm Team Lead tại …'],
    ['I mainly work with Spring Boot, Kafka, and PostgreSQL.', 'Tôi chủ yếu làm việc với …'],
    ['I enjoy solving hard problems and helping my team grow.', 'Tôi thích giải quyết vấn đề khó và giúp team phát triển.'] ] },
  { t: 'pp', title: 'Số năm kinh nghiệm (hiện tại hoàn thành)', pats: [
    ['I have ten years of experience in Java development.', 'Tôi có 10 năm kinh nghiệm.'],
    ['I have worked with microservices for four years.', 'Tôi làm việc với microservices được 4 năm.'],
    ['I have led a team of six people since 2021.', 'Tôi dẫn dắt team 6 người từ năm 2021.'],
    ['I have worked on high-traffic systems.', 'Tôi từng làm hệ thống tải cao.'] ] },
  { t: 'pas', title: 'Quá trình làm việc, dự án đã làm (quá khứ đơn)', pats: [
    ['I started my career as a backend developer in 2015.', 'Tôi bắt đầu sự nghiệp là backend developer năm 2015.'],
    ['I joined my current company in 2019.', 'Tôi vào công ty hiện tại năm 2019.'],
    ['In my last project, I built an order system for a big customer.', 'Ở dự án gần nhất, tôi xây hệ thống đặt hàng cho khách lớn.'],
    ['I led the migration to Spring Boot 3.', 'Tôi dẫn dắt việc nâng cấp lên Spring Boot 3.'] ] },
  { t: 'pc', title: 'Công việc / việc đang học hiện nay (hiện tại tiếp diễn)', pats: [
    ['Currently, I am leading a team of six people.', 'Hiện tôi đang dẫn dắt team 6 người.'],
    ['I am working on a booking system.', 'Tôi đang làm một hệ thống đặt chỗ.'],
    ['I am learning more about system design.', 'Tôi đang học thêm về thiết kế hệ thống.'] ] },
  { t: 'fut', title: 'Mong muốn, mục tiêu (will / want to / would like to)', pats: [
    ['I am looking for a chance to lead a bigger team.', 'Tôi đang tìm cơ hội dẫn dắt team lớn hơn.'],
    ['I would like to work on more challenging projects.', 'Tôi muốn làm các dự án thử thách hơn.'],
    ['In three years, I want to be a strong technical leader.', 'Sau 3 năm, tôi muốn là một leader kỹ thuật vững.'],
    ['I think my experience can help your team.', 'Tôi nghĩ kinh nghiệm của tôi giúp được team.'] ] },
];
/* Bài giới thiệu mẫu, mỗi câu gắn thì: [câu, id thì] */
window.INTRO_SAMPLE = [
  ['Hello, my name is Thomas.', 'ps'], ['I am a Java developer with ten years of experience.', 'ps'],
  ['I started my career in 2015, and I joined my current company in 2019.', 'pas'],
  ['For the last three years, I have been a team lead of six people.', 'pp'],
  ['I mainly work with Spring Boot, Kafka, and PostgreSQL.', 'ps'],
  ['In my last project, I built a booking system for a big customer.', 'pas'],
  ['Currently, I am learning more about system design.', 'pc'],
  ['In the future, I want to lead bigger projects and help my team grow.', 'fut'],
  ['I am happy to be here today.', 'ps'],
];

/* ============ GIỚI TỪ ============ */
window.PREPS = [
  { g: 'Kinh nghiệm và trách nhiệm', items: [
    ['experience WITH / IN + công nghệ, lĩnh vực', 'kinh nghiệm với…', 'I have experience with Kafka. I have experience in backend development.'],
    ['responsible FOR + việc', 'chịu trách nhiệm về…', 'I am responsible for the backend.'],
    ['in charge OF + việc', 'phụ trách…', 'I was in charge of the release.'],
    ['familiar WITH + công nghệ', 'quen thuộc với…', 'I am familiar with Docker.'],
    ['good AT + việc / V-ing', 'giỏi về…', 'I am good at solving hard problems.'],
    ['interested IN + việc', 'quan tâm đến…', 'I am interested in this position.'],
    ['proud OF + việc', 'tự hào về…', 'I am proud of my team.'],
    ['focus ON + việc', 'tập trung vào…', 'We focus on quality.'] ] },
  { g: 'So sánh và phụ thuộc', items: [
    ['different FROM', 'khác với…', 'An interface is different from an abstract class.'],
    ['similar TO', 'giống với…', 'A queue is similar to a line of people.'],
    ['depend ON', 'phụ thuộc vào…', 'It depends on the traffic.'],
    ['based ON', 'dựa trên…', 'The design is based on events.'],
    ['consist OF', 'gồm có…', 'The system consists of five services.'],
    ['compared TO / WITH', 'so với…', 'Compared to the old system, it is much faster.'],
    ['instead OF + V-ing / danh từ', 'thay vì…', 'We used Kafka instead of RabbitMQ.'] ] },
  { g: 'Làm việc và dự án', items: [
    ['work ON + dự án', 'làm (dự án)…', 'I worked on a payment project.'],
    ['work WITH + công nghệ / người', 'làm việc với…', 'I work with Spring Boot and with a small team.'],
    ['work FOR + công ty', 'làm cho…', 'I work for an outsourcing company.'],
    ['participate IN + hoạt động', 'tham gia…', 'I participated in the design meeting.'],
    ['deal WITH + vấn đề', 'xử lý…', 'I deal with production issues.'],
    ['migrate FROM … TO …', 'chuyển từ … sang …', 'We migrated from Spring Boot 2 to Spring Boot 3.'],
    ['integrate WITH + hệ thống', 'tích hợp với…', 'We integrated with a payment system.'],
    ['report TO + người', 'báo cáo cho…', 'I report to the project manager.'],
    ['discuss + việc (KHÔNG có about)', 'thảo luận…', 'We discussed the plan. (không nói "discussed about")'] ] },
  { g: 'Thời gian và nơi chốn', items: [
    ['IN + năm / tháng / buổi', 'vào năm / tháng…', 'I joined in 2019. We released in May.'],
    ['ON + thứ / ngày', 'vào thứ…', 'We deploy on Fridays.'],
    ['AT + giờ / lúc', 'vào lúc…', 'The error happened at night, at 2 a.m.'],
    ['FOR + khoảng thời gian', 'được (bao lâu)', 'I have worked here for three years.'],
    ['SINCE + mốc thời gian', 'từ khi…', 'I have worked here since 2021.'],
    ['IN production / ON the server / IN the cloud', 'trên môi trường…', 'The bug happened in production. The file is on the server.'],
    ['AT scale / BY default', 'ở quy mô lớn / mặc định', 'By default, Spring uses singleton beans.'] ] },
];
window.PREP_QUIZ = [
  { s: 'I have experience ___ Java and Spring Boot.', o: ['with', 'about', 'of'], a: 0, n: 'experience WITH + công nghệ.' },
  { s: 'I am responsible ___ the backend.', o: ['of', 'for', 'about'], a: 1, n: 'responsible FOR.' },
  { s: 'An interface is different ___ an abstract class.', o: ['with', 'than', 'from'], a: 2, n: 'different FROM.' },
  { s: 'I am interested ___ this position.', o: ['on', 'in', 'at'], a: 1, n: 'interested IN.' },
  { s: 'It depends ___ the number of users.', o: ['on', 'of', 'from'], a: 0, n: 'depend ON.' },
  { s: 'I am good ___ solving hard problems.', o: ['in', 'on', 'at'], a: 2, n: 'good AT.' },
  { s: 'I am familiar ___ Docker.', o: ['to', 'with', 'about'], a: 1, n: 'familiar WITH.' },
  { s: 'We migrated ___ Spring Boot 2 to Spring Boot 3.', o: ['from', 'of', 'at'], a: 0, n: 'migrate FROM … TO …' },
  { s: 'We discussed ___ the plan yesterday.', o: ['about', 'the (không cần giới từ)', 'on'], a: 1, n: 'discuss không đi với about: "We discussed the plan."' },
  { s: 'The design is based ___ events.', o: ['on', 'in', 'to'], a: 0, n: 'based ON.' },
  { s: 'The system consists ___ five services.', o: ['from', 'of', 'in'], a: 1, n: 'consist OF.' },
  { s: 'I worked ___ a payment project last year.', o: ['on', 'at', 'for'], a: 0, n: 'work ON + dự án.' },
  { s: 'I work ___ an outsourcing company.', o: ['in', 'for', 'to'], a: 1, n: 'work FOR + công ty.' },
  { s: 'I report ___ the project manager.', o: ['to', 'for', 'at'], a: 0, n: 'report TO + người.' },
  { s: 'I joined the company ___ 2019.', o: ['on', 'in', 'at'], a: 1, n: 'IN + năm.' },
  { s: 'The error happened ___ 2 a.m.', o: ['in', 'on', 'at'], a: 2, n: 'AT + giờ.' },
  { s: 'We deploy ___ Fridays.', o: ['in', 'on', 'at'], a: 1, n: 'ON + thứ trong tuần.' },
  { s: 'I have worked here ___ three years.', o: ['since', 'for', 'from'], a: 1, n: 'FOR + khoảng thời gian.' },
  { s: 'I have worked here ___ 2021.', o: ['for', 'since', 'in'], a: 1, n: 'SINCE + mốc thời gian.' },
  { s: 'The bug happened ___ production.', o: ['in', 'on', 'at'], a: 0, n: 'in production.' },
  { s: 'We used Kafka ___ of RabbitMQ.', o: ['instead', 'insteaded', 'rather'], a: 0, n: 'instead OF.' },
  { s: 'I am in charge ___ the release.', o: ['of', 'for', 'at'], a: 0, n: 'in charge OF.' },
  { s: 'We focus ___ quality, not only speed.', o: ['in', 'on', 'at'], a: 1, n: 'focus ON.' },
  { s: 'We integrated ___ a payment system.', o: ['with', 'on', 'of'], a: 0, n: 'integrate WITH.' },
  { s: 'I am proud ___ my team.', o: ['of', 'for', 'about'], a: 0, n: 'proud OF.' },
  { s: 'Compared ___ the old system, it is much faster.', o: ['of', 'to', 'than'], a: 1, n: 'compared TO / WITH.' },
  { s: '___ default, Spring creates singleton beans.', o: ['In', 'By', 'On'], a: 1, n: 'BY default.' },
  { s: 'I participated ___ the design meeting.', o: ['in', 'on', 'to'], a: 0, n: 'participate IN.' },
];

/* ============ TÍNH TỪ ============ */
window.ADJ = [
  { t: 'Vị trí và số nhiều', pts: [
    ['Tính từ đứng TRƯỚC danh từ, hoặc sau be. Không thêm -s dù danh từ số nhiều.', 'many different services (không nói "many differents services")'],
    ['Be + tính từ: không thiếu be.', 'The query is slow. (không nói "The query slow")'] ] },
  { t: 'Tính từ ghép với số: bỏ -s', pts: [
    ['số + danh từ số ít + tính từ, nối bằng gạch ngang.', 'a ten-year-old system (không phải "ten-years-old"), a two-hour meeting, a five-person team'],
    ['Cụm hay dùng.', 'high-traffic system, real-time application, well-known tool, large-scale project'] ] },
  { t: '-ed hay -ing', pts: [
    ['-ed: cảm xúc của người. -ing: tính chất của việc, vật.', 'I am interested in this job. The job is interesting.'],
    ['Cặp hay nhầm.', 'excited / exciting, confused / confusing, challenged / challenging, bored / boring, surprised / surprising'],
    ['Nói về dự án: dùng -ing. Nói về bản thân: dùng -ed.', 'The project was challenging. I was very excited about it.'] ] },
  { t: 'So sánh hơn và nhất', pts: [
    ['Tính từ ngắn + -er / the -est. Không dùng more cùng -er.', 'faster than, the fastest (không nói "more faster")'],
    ['Tính từ dài: more … than / the most …', 'more reliable than, the most important'],
    ['Bất quy tắc.', 'good → better → the best; bad → worse → the worst'],
    ['Dùng than, không dùng "that" hay "then".', 'ArrayList is faster than LinkedList for reading.'] ] },
  { t: 'Tính từ + giới từ', pts: [
    ['Các cặp cố định, học thuộc cả cụm.', 'interested IN, good AT, responsible FOR, familiar WITH, different FROM, similar TO, afraid OF, aware OF, satisfied WITH, proud OF'] ] },
  { t: 'Tính từ chuyên ngành hay dùng', pts: [
    ['Mô tả hệ thống.', 'reliable (đáng tin), scalable (mở rộng được), flexible (linh hoạt), secure (an toàn), stable (ổn định), efficient (hiệu quả), simple / complex (đơn giản / phức tạp)'],
    ['Mô tả vấn đề và áp lực.', 'critical (nghiêm trọng), legacy (cũ, kế thừa), slow, heavy load (tải nặng), tight deadline (deadline gấp)'] ] },
  { t: 'Cụm hay dùng sai (collocation)', pts: [
    ['Dùng đúng tính từ với danh từ.', 'high traffic / high load (không nói "big traffic"), a tight deadline (không "a short deadline"), a strong team, a good fit'],
    ['very / too / enough.', 'very fast = rất nhanh. too slow = chậm quá (không ổn). fast enough = đủ nhanh.'] ] },
  { t: 'Thứ tự khi có nhiều tính từ', pts: [
    ['ý kiến → kích thước → tuổi → loại → danh từ. Trong phỏng vấn dùng tối đa 2–3 tính từ.', 'a good new Java project, a large legacy banking system'] ] },
];
window.ADJ_QUIZ = [
  { s: 'We have many ___ services in the system.', o: ['different', 'differents', 'differently'], a: 0, n: 'Tính từ không thêm -s.' },
  { s: 'We maintain a ___ system.', o: ['ten-years-old', 'ten-year-old', 'ten year olds'], a: 1, n: 'Số + danh từ số ít: ten-year-old.' },
  { s: 'The project was very ___.', o: ['challenged', 'challenging', 'challenge'], a: 1, n: 'Nói về dự án: -ing.' },
  { s: 'I was very ___ about the new project.', o: ['excited', 'exciting', 'excite'], a: 0, n: 'Cảm xúc của mình: -ed.' },
  { s: 'ArrayList is ___ than LinkedList for reading.', o: ['more fast', 'more faster', 'faster'], a: 2, n: 'Tính từ ngắn: faster, không có more.' },
  { s: 'This solution is ___ than the old one.', o: ['more reliable', 'reliabler', 'most reliable'], a: 0, n: 'Tính từ dài: more reliable.' },
  { s: 'This is the ___ solution for our case.', o: ['best', 'goodest', 'most good'], a: 0, n: 'good → better → best.' },
  { s: 'The query is ___ because there is no index.', o: ['slow', 'slowly', 'slows'], a: 0, n: 'Sau be dùng tính từ, không dùng trạng từ.' },
  { s: 'The server handled the traffic ___.', o: ['good', 'well', 'goodly'], a: 1, n: 'Bổ nghĩa cho động từ dùng trạng từ: well.' },
  { s: 'We worked under a ___ deadline.', o: ['tight', 'short', 'narrow'], a: 0, n: 'Collocation: tight deadline.' },
  { s: 'The system has a ___ traffic during sales.', o: ['big', 'high', 'tall'], a: 1, n: 'Collocation: high traffic.' },
  { s: 'It is a ___ application.', o: ['real-time', 'real time', 'really time'], a: 0, n: 'Tính từ ghép: real-time.' },
  { s: 'I am ___ in this position.', o: ['interesting', 'interested', 'interest'], a: 1, n: 'interested IN: mình là người quan tâm.' },
  { s: 'The meeting was ___.', o: ['bored', 'boring', 'bore'], a: 1, n: 'Nói về vật, sự việc: -ing.' },
  { s: 'The code is ___, so it is easy to test.', o: ['simply', 'simple', 'simpler of'], a: 1, n: 'Sau be dùng tính từ: simple.' },
  { s: 'We need a ___ design that can grow with the users.', o: ['scalable', 'scale', 'scaling of'], a: 0, n: 'scalable = có thể mở rộng.' },
  { s: 'The page is ___ slow for our users. They leave.', o: ['too', 'enough', 'very much'], a: 0, n: 'too + tính từ = quá mức, không ổn.' },
  { s: 'The cache is fast ___ for this case.', o: ['enough', 'too', 'very'], a: 0, n: 'tính từ + enough = đủ.' },
  { s: 'I have a ___ team of six people.', o: ['small', 'smalls', 'smally'], a: 0, n: 'Tính từ không biến đổi.' },
  { s: 'It is a ___ system with no documentation.', o: ['legacy', 'legacies', 'legacying'], a: 0, n: 'legacy system = hệ thống cũ.' },
  { s: 'Which sentence is correct?', o: ['I am agree with you.', 'I agree with you.', 'I agreeing with you.'], a: 1, n: 'agree là động từ, không dùng be.' },
  { s: 'Which sentence is correct?', o: ['It very fast.', 'It is very fast.', 'It be very fast.'], a: 1, n: 'Thiếu động từ be.' },
];

/* ============ BÀI TẬP CHỌN THÌ ============ */
window.TENSE_QUIZ = [
  { s: 'Last year, our API ___ very slow.', o: ['becomes', 'became', 'has become'], a: 1, n: 'Kể chuyện có "last year": quá khứ đơn.' },
  { s: 'I ___ the logs and found a slow query.', o: ['check', 'checked', 'have checked'], a: 1, n: 'Hành động trong chuyện đã xảy ra: quá khứ đơn.' },
  { s: 'Spring ___ the bean and injects it.', o: ['create', 'creates', 'created'], a: 1, n: 'Cơ chế, hiện tại đơn, ngôi thứ ba số ít: creates.' },
  { s: 'I ___ with Java for ten years.', o: ['work', 'worked', 'have worked'], a: 2, n: 'for + khoảng thời gian, còn tiếp tục: hiện tại hoàn thành.' },
  { s: 'I have led the team ___ 2021.', o: ['for', 'since', 'in'], a: 1, n: 'since + mốc thời gian.' },
  { s: 'I ___ Redis last year, and it reduced the load.', o: ['have used', 'used', 'use'], a: 1, n: 'Có mốc "last year": quá khứ đơn.' },
  { s: 'Have you ever ___ Kafka?', o: ['work with', 'worked with', 'working with'], a: 1, n: 'Have you ever + V3.' },
  { s: 'Currently, I ___ a team of six people.', o: ['lead', 'am leading', 'led'], a: 1, n: 'Hiện tại đang diễn ra: hiện tại tiếp diễn.' },
  { s: 'We ___ a big sale when the database went down.', o: ['were running', 'run', 'have run'], a: 0, n: 'Việc nền lúc sự cố xảy ra: quá khứ tiếp diễn (were running); việc chen vào dùng quá khứ đơn (went down).' },
  { s: 'We were deploying when the service ___.', o: ['stops', 'stopped', 'was stopping'], a: 1, n: 'Việc chen vào: quá khứ đơn.' },
  { s: 'What ___ you do if the API is very slow?', o: ['will', 'would', 'did'], a: 1, n: 'Câu hỏi giả định: would.' },
  { s: 'If the database goes down, we ___ to the replica.', o: ['switch', 'will switch', 'switched'], a: 1, n: 'Điều kiện loại 1: if + hiện tại đơn, will + V.' },
  { s: 'I would ___ the logs first.', o: ['to check', 'check', 'checking'], a: 1, n: 'would + V nguyên mẫu.' },
  { s: 'In three years, I ___ to be a technical leader.', o: ['want', 'wanted', 'am wanting'], a: 0, n: 'want ở hiện tại đơn (không dùng tiếp diễn).' },
  { s: 'We ___ Docker for local development.', o: ['using', 'are using', 'is using'], a: 1, n: 'Cần be: are using.' },
  { s: 'The service ___ not respond, so we restarted it.', o: ['do', 'does', 'did'], a: 2, n: 'Kể chuyện đã xảy ra: did not respond.' },
  { s: 'I did not ___ the reason at first.', o: ['know', 'knew', 'known'], a: 0, n: 'Sau did not dùng V nguyên mẫu.' },
  { s: 'After that, the response time ___ down to 200 ms.', o: ['goes', 'went', 'gone'], a: 1, n: 'Kết quả của chuyện đã xảy ra: went (bất quy tắc).' },
  { s: 'He ___ a team of six people since 2021.', o: ['lead', 'has led', 'leads for'], a: 1, n: 'has + V3 với ngôi he.' },
  { s: 'I ___ never ___ Kubernetes in production.', o: ['have / used', 'did / use', 'am / using'], a: 0, n: 'Kinh nghiệm: have never used.' },
];

/* Luật nhắc lỗi bổ sung cho ô viết câu trả lời */
(function () {
  LINT.push(
    { re: /\bdepends?\s+(of|from|to)\b/i, msg: 'depend ON (không phải of / from / to)' },
    { re: /\bresponsible\s+(of|about|to the)\b/i, msg: 'responsible FOR + việc' },
    { re: /\binterested\s+(on|about|to)\b/i, msg: 'interested IN + việc' },
    { re: /\bgood\s+(in|on|for)\s+(solving|coding|java|writing|design)/i, msg: 'good AT + việc' },
    { re: /\bfamiliar\s+(to|about|of)\b/i, msg: 'familiar WITH + công nghệ' },
    { re: /\bdiscuss(ed|es|ing)?\s+about\b/i, msg: 'discuss + việc, không có about' },
    { re: /\bI\s+am\s+agree\b/i, msg: 'I agree (agree là động từ, không dùng am)' },
    { re: /\b\w+-years-old\b/i, msg: 'ten-year-old system (số + danh từ số ít, bỏ -s)' },
    { re: /\b(am|is|are)\s+interesting\s+in\b/i, msg: 'I am INTERESTED in (người thì dùng -ed; vật thì dùng -ing)' },
    { re: /\bdifferents\b/i, msg: 'tính từ không thêm -s: different' },
    { re: /\bhave\s+worked\s+since\s+(two|three|four|five|ten|\d+)\s+years\b/i, msg: 'for + khoảng thời gian (for ten years)' },
    { re: /\b(big|large)\s+traffic\b/i, msg: 'nói high traffic / heavy traffic (không nói big traffic)' }
  );
})();

/* Bổ sung: câu hỏi Team Lead (g:'lead'), câu hỏi kỹ thuật còn thiếu (g:'tech'), câu hỏi ngược, truyện STAR mẫu.
   Tải sau data.js và answers.js. */
(function () {
  const add = (g, t, q, a) => { QUESTIONS.push({ q, t, g }); ANS[q] = a; };

  /* ================= TEAM LEAD ================= */
  add('lead', 'beh', "How do you estimate the work for a new feature?",
    "First, I split the feature into small tasks. Then I ask the developers who will do the work to estimate each task. I add a buffer for testing and for risks, usually about twenty percent. I also compare with similar tasks from the past. If the requirement is not clear, I give a range, not one number.");
  add('lead', 'beh', "How do you assign tasks to your team members?",
    "I look at the skills and the interests of each person. I give difficult tasks to experienced people, and simpler tasks with some challenge to juniors. I also pair them, so they can learn. I explain why the task is important, and I check the progress often, but I do not control every step.");
  add('lead', 'hyp', "What would you do if a team member is not performing well?",
    "First, I would talk to the person in private and listen. I want to understand the reason. It can be skills, motivation, or a personal problem. Then we set clear goals and I give support, for example pair programming or training. I follow up every week. If nothing improves after some time, I talk to my manager.");
  add('lead', 'hyp', "What would you do if two team members have a conflict?",
    "I would talk to each person separately and listen to both sides. Then I would bring them together and focus on the problem, not on the person. We find a solution with clear rules, for example how to review the code. If it continues, I would change who works together. I try to solve it early.");
  add('lead', 'hyp', "What would you do if the customer asks for a change one week before the release?",
    "First, I would understand the reason and how big the change is. Then I would explain the impact on the schedule, the risk, and the quality. I would give options. For example, we release on time without this change and add it in the next version, or we move the date. I decide together with the customer, and I write it down.");
  add('lead', 'hyp', "What would you do if you find a serious risk and the deadline is very close?",
    "I would tell the customer and my manager early. A hidden risk is worse than a late message. I would explain the risk with facts and give options: fix it with a later date, reduce the scope, or release with a clear workaround. I would also make a plan to reduce the risk and report the progress every day.");
  add('lead', 'story', "Tell me about a time you helped a junior developer grow.",
    "In my last team, a junior developer was afraid to ask questions. I had a short one-to-one meeting with him every week. I gave him small tasks and reviewed his code together with him, and I explained why. After six months, he could build a feature alone. Later, he even helped the new members. I was very proud.");
  add('lead', 'story', "Tell me about a time you made a hard decision as a team lead.",
    "Once, we found a serious bug two days before the release. The customer wanted to keep the date. I decided to delay the release by three days. I explained the risk to the customer with facts. They were not happy at first, but after the release there was no incident. I learned that honest communication builds trust.");
  add('lead', 'story', "Tell me about a time you had to say no to a customer.",
    "A customer asked for five new features in a two-week sprint. The team could not finish all of them with good quality. I said no politely. I explained our capacity and showed the priority list. Then I offered the two most important features first. The customer agreed, and we delivered them without bugs.");
  add('lead', 'story', "Tell me about a time you improved your team's process.",
    "Our releases were slow and risky because we deployed by hand. I proposed a CI/CD pipeline. First, I made a small version with automatic build and test. Then I added automatic deployment to the test server. The release time went from half a day to thirty minutes, and the number of release bugs went down. The team liked it.");
  add('lead', 'beh', "How do you work with Japanese customers?",
    "I try to be clear, polite, and on time. I report the progress regularly, and I tell them early if there is a problem. I write the important points in a document or an email after each meeting. I also pay attention to the details and the quality, because this is very important for them. If I do not understand, I ask a question and confirm.");
  add('lead', 'beh', "How do you communicate with a customer when the requirement is not clear?",
    "I do not guess. I ask questions to understand the real goal. Then I write down my understanding and send it to the customer for confirmation. If it is possible, I make a small prototype or a sample screen. We also agree on the open points and the date to decide them. This avoids rework later.");
  add('lead', 'beh', "What is your leadership style?",
    "I try to be a supportive leader. I set clear goals and give the team freedom to decide how. I trust people, but I check the results. I also stay close to the technical work, so I can help when the team has a hard problem. I give feedback often, and I thank people for good work.");
  add('lead', 'beh', "How do you motivate your team?",
    "I think people are motivated when they see the purpose and can grow. So I explain why each task is important. I give people chances to learn new things and to take responsibility. I also say thank you in public when someone does a good job. And I protect the team from too much pressure and overtime.");
  add('lead', 'beh', "How do you run a code review process in your team?",
    "Every change goes through a pull request, and at least one person reviews it. We keep pull requests small. We have a checklist for logic, tests, naming, and security. Reviews are polite, and we explain the reason. We also use automatic checks, like a linter and tests, so people can focus on the design.");
  add('lead', 'beh', "How do you onboard a new member?",
    "On the first day, I give a short introduction to the project, the tools, and the team. I prepare a document and a local setup guide. I give a buddy to help with questions. The first task is small and clear, so the person can finish it in a few days. After two weeks, I have a talk to get feedback.");
  add('lead', 'how', "How do you manage technical debt?",
    "First, we make it visible. We keep a list of the technical debt items with the impact. Then we use a part of each sprint, about ten to twenty percent, to reduce it. We fix the most risky parts first. I also explain the cost to the product owner in simple words, for example slower delivery and more bugs.");
  add('lead', 'how', "How do you make sure that your team delivers with good quality?",
    "I use several layers. We have code reviews and automatic tests in the pipeline. We agree on a clear definition of done. We also test important flows before the release and monitor the system after the release. When a bug happens, we find the root cause and fix the process, not only the code.");
  add('lead', 'how', "How does your team work with Agile and Scrum?",
    "We work in two-week sprints. At the start, we plan the sprint with the product owner. Every day we have a short daily meeting. At the end, we have a demo and a retrospective. In the retrospective, we choose one or two things to improve. I think the most important point is to keep the process simple and useful.");
  add('lead', 'beh', "How do you balance coding and management work?",
    "I plan my time. About half of my time is for the team: meetings, reviews, and helping people. The other half is for technical work, like design and the difficult parts of the code. I do not take the critical path tasks, because meetings can interrupt me. I give those to the team and support them.");
  add('lead', 'hyp', "What would you do if the team always misses the sprint goal?",
    "First, I would look for the root cause with the team in the retrospective. It can be big estimates, changing requirements, or too many interruptions. Then I would make small changes, for example smaller tasks and a better definition of ready. I would also protect the sprint from new requests. I would check the result after two sprints.");
  add('lead', 'choose', "Would you rewrite the old system or refactor it step by step?",
    "In most cases, I choose to refactor step by step. A full rewrite is expensive and risky, and the business has to wait a long time. I would add tests first and then improve one module at a time. I would only choose a rewrite if the old technology is dead or the design cannot support the new needs.");
  add('lead', 'beh', "How do you give feedback to a team member?",
    "I give feedback early and in private. I talk about specific facts, not about the personality. For example, I say what I saw and what the impact was. Then I ask for the person's view and we agree on the next step. I also give positive feedback, not only the negative.");
  add('lead', 'beh', "How do you report the project status to the customer or manager?",
    "I send a short report every week. It has the progress, the next plan, the risks, and the help that I need. I use simple words and numbers, for example the percent done and the remaining days. If there is a big problem, I do not wait for the weekly report. I tell them immediately with some options.");
  add('lead', 'hyp', "What would you do if a key member wants to leave the team?",
    "First, I would talk to the person to understand the reason. If I can, I would help, for example with a new challenge or a better workload. At the same time, I would reduce the risk. I would ask the person to share knowledge, write documents, and train another member. I would also thank the person and keep a good relationship.");

  /* ================= KỸ THUẬT BỔ SUNG ================= */
  add('tech', 'def', "What is a database index?",
    "An index is a data structure that helps the database find rows quickly. It works like the index of a book. Without an index, the database reads the whole table. With an index, it jumps to the right rows. But indexes use space and make writes a little slower, so we add them carefully.");
  add('tech', 'def', "What is a transaction isolation level?",
    "An isolation level decides how much one transaction can see the changes of other transactions. A low level is faster but can give problems like dirty reads. A high level, like serializable, is safer but slower. Most databases use read committed by default. PostgreSQL uses read committed, and MySQL uses repeatable read.");
  add('tech', 'def', "What is JWT?",
    "JWT stands for JSON Web Token. It is a signed token that has some data about the user, like the ID and the roles. The server signs it, so nobody can change it. The client sends it in every request. The server does not need to keep a session. We must keep it short-lived and use HTTPS.");
  add('tech', 'def', "What is Spring Security?",
    "Spring Security is a framework for authentication and authorization in Spring applications. It uses a chain of filters before the request reaches our controller. We configure which URLs are public and which roles can open the others. It also helps with password encoding, CSRF protection, and JWT or OAuth login.");
  add('tech', 'def', "What is a record in Java?",
    "A record is a short way to write an immutable data class. We write only the fields, and Java creates the constructor, the getters, equals, hashCode, and toString. It came in Java 16 and we can use it in Java 17. I use records for DTOs and API responses.");
  add('tech', 'def', "What is the Stream API used for?",
    "The Stream API helps us process collections in a clear way. We can filter, map, and collect the data with a few lines of code. Streams do not change the original list. For big data, we can use a parallel stream, but I use it carefully. I prefer streams when they make the code easier to read.");
  add('tech', 'def', "What is a deadlock?",
    "A deadlock happens when two threads wait for each other, and both wait forever. For example, thread A holds lock 1 and wants lock 2, while thread B holds lock 2 and wants lock 1. To avoid it, we always take locks in the same order, or use a timeout. We can find it with a thread dump.");
  add('tech', 'def', "What is rate limiting?",
    "Rate limiting controls how many requests a client can send in a period of time. For example, one hundred requests per minute. If the client sends more, we return the status 429. It protects the system from abuse and from too much load. We can implement it with a gateway or with Redis.");
  add('tech', 'def', "What is CI/CD?",
    "CI/CD is an automatic process for building, testing, and deploying the code. Continuous integration means that every commit is built and tested. Continuous delivery means that we can deploy to production at any time, with a small, safe step. It makes releases faster and less risky. I used Jenkins and GitHub Actions.");
  add('tech', 'def', "What is eventual consistency?",
    "Eventual consistency means that the data in different places can be different for a short time, but later it becomes the same. We see it in distributed systems, for example when a service updates its data from events. We accept it to get better performance and availability. We must design the screens and the logic with this delay in mind.");
  add('tech', 'def', "What is the CAP theorem?",
    "The CAP theorem says that a distributed system cannot guarantee consistency, availability, and partition tolerance at the same time. Network partitions can happen, so we must choose between consistency and availability. For payments, I choose consistency. For a news feed, availability is more important.");
  add('tech', 'cmp', "What is the difference between PUT and PATCH?",
    "PUT replaces the whole resource, so we send all the fields. PATCH changes only some fields, so we send only what changed. PUT is idempotent. PATCH can be idempotent too, but it depends on how we design it. For a small update, like changing a status, I use PATCH.");
  add('tech', 'cmp', "What's the difference between a unit test and an integration test?",
    "A unit test checks one small piece of code, and we mock the other parts. It is fast and we can run many of them. An integration test checks that several parts work together, for example the service and the real database. It is slower but finds different bugs. I use many unit tests and a smaller number of integration tests.");
  add('tech', 'cmp', "What is the difference between synchronized and ReentrantLock?",
    "Synchronized is simple and the JVM releases the lock for us. ReentrantLock gives more control. We can try to take the lock with a timeout, and we can use fair locking. But we must unlock it ourselves in a finally block. I use synchronized for simple cases and ReentrantLock when I need the extra features.");
  add('tech', 'choose', "Would you choose SQL or NoSQL for this project?",
    "It depends on the data. For most business systems, I choose SQL, because we need transactions and clear relations. I choose NoSQL when the data is flexible, the volume is very high, or we need very fast reads by key. In many projects, we use both, for example PostgreSQL for the main data and Redis for the cache.");
  add('tech', 'choose', "JWT or server sessions, which one would you use?",
    "For a simple web application, server sessions are easy and safe, and we can cancel them at any time. For many services or a mobile app, JWT is more convenient because the server does not keep the state. If I use JWT, I keep it short-lived and use a refresh token. The choice depends on the architecture.");
  add('tech', 'how', "How does an index speed up a query?",
    "Most indexes are a balanced tree, like a B-tree. The database searches the tree and finds the rows in a few steps, not by reading the whole table. It works best on columns that we filter or join often. The order of the columns in a composite index is important. We can check it with the explain plan.");
  add('tech', 'how', "How do you secure a REST API?",
    "First, I use HTTPS everywhere. Then I use authentication, for example JWT or OAuth, and check the roles on each endpoint. I validate all the input and use prepared statements to avoid SQL injection. I also add rate limiting and do not show internal errors. And I never log passwords or tokens.");
  add('tech', 'how', "How does JWT authentication work?",
    "The user logs in with a username and a password. The server checks them and creates a signed token. The client keeps the token and sends it in the Authorization header of each request. The server checks the signature and the expiry time, then reads the user and the roles from the token. When it expires, the client uses a refresh token.");
  add('tech', 'how', "How do you find a memory leak in a Java application?",
    "First, I see that the memory grows and does not go down after garbage collection. Then I take a heap dump and open it with a tool like Eclipse MAT or VisualVM. I look for the objects that use the most memory and who holds them. Often it is a static collection or a cache without a limit. After the fix, I watch the memory again.");
  add('tech', 'how', "How do you handle a slow SQL query?",
    "First, I find it with the slow query log or the monitoring. Then I read the explain plan and look for full table scans. Often the fix is an index or a better query. If the data is very big, I consider pagination or a cache. After the change, I measure again to confirm it is faster.");
  add('tech', 'how', "How do you test a Spring Boot application?",
    "I write unit tests for the business logic with JUnit and Mockito. For the web layer, I use MockMvc. For the database, I use integration tests with Testcontainers, so we test with a real PostgreSQL. I also run these tests in the CI pipeline. I do not try to reach one hundred percent. I focus on the important flows.");
  add('tech', 'how', "How do you deploy without downtime?",
    "I use a rolling update or a blue-green deployment. In Kubernetes, new pods start and pass the readiness check before the old pods stop. The application must finish the current requests when it shuts down. For the database, I make changes backward compatible, in small steps. And I have a quick rollback plan.");
  add('tech', 'how', "How do you monitor a service in production?",
    "I watch three things: logs, metrics, and traces. We use Prometheus and Grafana for the metrics, like response time, error rate, and CPU. We use a central log system to search the logs. We have alerts for important problems, so we know before the customer tells us. We also have a health check endpoint.");
  add('tech', 'why', "Why do we use database migration tools like Flyway?",
    "A migration tool keeps the database changes in version-controlled files. So every environment has the same schema, and the change runs in order. We can review the changes like code. It also helps new developers to create the database easily. Without it, people change the database by hand and make mistakes.");
  add('tech', 'why', "Why do we write unit tests?",
    "Unit tests find bugs early, when they are cheap to fix. They also give us confidence to change the code, for example when we refactor. Good tests are like a safety net, and they also show how the code should work. They save time in the long term, even if we spend time to write them.");

  /* ================= CÂU HỎI NGƯỢC ================= */
  const askMore = [
    ["What does success look like in this role after six months?", "Sau 6 tháng, thế nào là thành công ở vị trí này?"],
    ["How does the team work with the customers?", "Team làm việc với khách hàng như thế nào?"],
    ["What is your development process? Do you use Scrum?", "Quy trình phát triển là gì? Có dùng Scrum không?"],
    ["How do you do code review and testing?", "Review code và test như thế nào?"],
    ["How does the company support learning and training?", "Công ty hỗ trợ học tập, đào tạo ra sao?"],
    ["What are the next steps in the interview process?", "Các bước tiếp theo của quy trình phỏng vấn?"],
    ["How is the performance of a team lead evaluated?", "Hiệu quả làm việc của Team Lead được đánh giá thế nào?"],
    ["What are the biggest technical challenges for the team now?", "Thách thức kỹ thuật lớn nhất của team hiện giờ?"],
    ["Is there anything about my experience that worries you?", "Có điều gì trong kinh nghiệm của tôi khiến anh/chị còn băn khoăn không?"],
    ["Will I work with Japanese customers directly?", "Tôi có làm việc trực tiếp với khách hàng Nhật không?"],
  ];
  const askBase = ["Công việc một ngày điển hình ở vị trí này như thế nào?", "Team dùng những công nghệ nào?", "Team có bao nhiêu người?", "Thách thức lớn nhất của dự án là gì?"];
  askMore.forEach(a => ASK_BACK.push(a[0]));
  window.ASK_VI = askBase.concat(askMore.map(a => a[1]));

  /* ================= TRUYỆN STAR MẪU (khớp thứ tự STAR_PROMPTS) ================= */
  window.STAR_EX = [
    { s: "In my last project, we built a booking system for a big customer. The traffic was high, about five thousand requests per second.", t: "I was the tech lead. I was responsible for the architecture and for the performance.", a: "I did a load test and found that the database was the bottleneck. I added a Redis cache for the read data and a Kafka queue for the slow jobs. I also tuned the connection pool.", r: "The response time was under 200 milliseconds and the system was stable on the launch day. The customer was very happy." },
    { s: "One night, our payment service had a serious bug. Some customers were charged twice.", t: "I had to find the cause and stop the problem quickly.", a: "I checked the logs and found that a retry sent the same request two times. First, I stopped the retry. Then I added an idempotency key and wrote a test. I also helped the support team to refund the customers.", r: "We fixed it in three hours and there was no repeat. We also added an alert for duplicate payments." },
    { s: "Our search API was very slow. It took five seconds when the data grew.", t: "My task was to make it under one second.", a: "I used a profiler and found an N plus one problem. I changed the query to use a join fetch, added an index, and cached the common searches.", r: "The response time went down to 300 milliseconds. I also added a performance test to the pipeline." },
    { s: "The customer wanted to move our system from Spring Boot 2 to Spring Boot 3, with Java 17. The system was big and old.", t: "I led the migration and had to avoid downtime.", a: "I made a plan with small steps. First, we upgraded the dependencies and fixed the javax to jakarta changes. We added tests for the important flows. Then we deployed to the test server and checked the results. We released it step by step.", r: "We finished in two months, with no downtime. The startup time was also about fifteen percent faster." },
    { s: "A teammate and I had different opinions about a new framework for a small service.", t: "I had to solve the disagreement without hurting the team.", a: "I listened to his reasons first. Then I suggested a small test to compare both options with data. We looked at the result together.", r: "We chose the simple solution and kept a good relationship. After that, we used the same way for other decisions." },
    { s: "In one project, we were late by one week because I underestimated the payment integration.", t: "I had to tell the customer and recover the plan.", a: "I told the customer early and explained the reason. We reduced the scope and focused on the most important part. I also asked two people to work together on the hardest task.", r: "We delivered the important part on the new date. After that, I added a buffer to my estimates and made weekly risk checks." },
    { s: "I became the lead of a team of six people, and two of them were junior.", t: "I had to share the work and help the team grow.", a: "I gave tasks by skill and interest. I paired the juniors with seniors. I had a short one-to-one meeting with each person every week and gave feedback.", r: "After six months, the team was faster and one junior could work alone. The customer gave us good feedback." },
    { s: "Our release process was manual and slow. A release took half a day and often had mistakes.", t: "I wanted to make releases faster and safer.", a: "I proposed a CI/CD pipeline. First, I made an automatic build and test. Then I added automatic deployment to the test server. I also wrote a short guide for the team.", r: "The release time went down to thirty minutes. The number of release bugs also went down by about half." },
    { s: "We needed to choose a message system for a new project. The team was split between Kafka and RabbitMQ.", t: "I had to make a decision and explain it.", a: "I listed the needs: volume, replay, and the skills of the team. I compared the cost and the risk of both options and made a small test. I chose RabbitMQ for the first version.", r: "We launched on time. When the volume grew a year later, we moved the main flow to Kafka, and the change was smooth." },
    { s: "Once, I approved a pull request quickly because we were in a hurry. It had a bug in the discount logic.", t: "I had to fix the problem and make sure it does not happen again.", a: "After the release, I found the wrong discount in the data. I told the customer and fixed it in the same day. Then I changed our review checklist and added a test for this kind of rule.", r: "The customer lost only a small amount, and trust stayed good. I learned that I should never skip a review, even when we are in a hurry." },
  ];
})();

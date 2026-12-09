# Mẫu câu hỏi phỏng vấn và ngữ pháp để trả lời

Dành cho trình độ A2. Mục tiêu:
1. **Nghe ra** người phỏng vấn đang hỏi **dạng gì**.
2. Trả lời đúng **thì (tense)** và đúng **khung câu** cho dạng đó.

Mẹo nghe: chỉ cần bắt được **từ đầu câu hỏi** (What / How / Why / Have you / Tell me / What if…) là biết phải trả lời kiểu gì.

---

## Bảng tóm tắt: nghe từ đầu câu → trả lời bằng thì nào

| Câu hỏi bắt đầu bằng | Họ muốn | Trả lời bằng thì | Bắt đầu câu trả lời |
|---|---|---|---|
| What is … / What does … mean? | Định nghĩa | Hiện tại đơn | "X is …" |
| What's the difference between … and …? | So sánh | Hiện tại đơn | "The main difference is …" |
| How does … work? | Cơ chế | Hiện tại đơn | "First, … Then, …" |
| Why do we use …? / Why …? | Lý do | Hiện tại đơn | "Because …" / "We use it to …" |
| When would you use …? | Khi nào dùng | would / Hiện tại đơn | "I would use it when …" |
| Have you ever …? / Have you worked with …? | Kinh nghiệm có/không | Hiện tại hoàn thành → Quá khứ đơn | "Yes, I have. In my last project, I used …" |
| Tell me about a time … / Describe a situation … | Câu chuyện thật | **Quá khứ đơn** | "In my last project, we had …" |
| How did you …? | Cách đã làm | **Quá khứ đơn** | "I checked … and found …" |
| What would you do if …? / What if …? | Tình huống giả định | **would** | "First, I would …" |
| How would you design …? | Thiết kế | **would** / will | "I would start with …" |
| Which one would you choose? | Lựa chọn | would | "I would choose X because …" |
| Can you walk me through …? | Kể từng bước | Theo nội dung | "Sure. First, … Then, … Finally, …" |
| Could you elaborate? / Can you go deeper? | Nói chi tiết hơn | Giữ thì cũ | "Sure. For example, …" |

---

## Dạng 1. Hỏi định nghĩa — "What is …?"

**Câu hỏi hay gặp**
- What is dependency injection?
- What does `@Transactional` do?
- What do you mean by "idempotent"?
- Can you explain what a thread pool is?

**Ngữ pháp:** hiện tại đơn — `S + is / are / V(s/es)`

**Khung trả lời**
```
X is a … that … .
We use it to … .
For example, … .
```

**Ví dụ**
> "Dependency injection **is** a way to give an object the things it needs.
> Spring **creates** the objects and **injects** them for us.
> We **use** it to make code easier to test.
> For example, I **inject** the repository into the service through the constructor."

⚠️ Lỗi hay gặp: quên **-s** với ngôi thứ ba số ít.
- ❌ Spring create the bean. → ✅ Spring **creates** the bean.
- ❌ It help us. → ✅ It **helps** us.

---

## Dạng 2. Hỏi so sánh — "What's the difference …?"

**Câu hỏi hay gặp**
- What's the difference between an interface and an abstract class?
- ArrayList or LinkedList — which is better?
- How is X different from Y?
- Compare optimistic and pessimistic locking.

**Ngữ pháp:** so sánh hơn + từ nối đối lập

| Mẫu | Ví dụ |
|---|---|
| A is **faster than** B | ArrayList is **faster than** LinkedList for reading. |
| A is **more** flexible **than** B | An interface is **more flexible than** an abstract class. |
| A …, **but / while** B … | ArrayList uses an array, **while** LinkedList uses nodes. |
| **The main difference is** (that) … | **The main difference is that** a class can implement many interfaces. |
| **Both** A **and** B … | **Both** of them can have methods. |
| A is better **for** …, B is better **for** … | Redis is better **for** shared data, Caffeine is better **for** speed. |

**Khung trả lời**
```
The main difference is … .
A … , while B … .
I use A when … , and B when … .
```

⚠️ Lỗi hay gặp:
- ❌ more faster → ✅ **faster**
- ❌ different with → ✅ different **from**

---

## Dạng 3. Hỏi cơ chế — "How does … work?"

**Câu hỏi hay gặp**
- How does HashMap work?
- How does garbage collection work?
- What happens when you call a `@Transactional` method?
- What happens when you type a URL and press Enter?

**Ngữ pháp:** hiện tại đơn + từ chỉ trình tự; **câu bị động** rất hay dùng

| Từ trình tự | |
|---|---|
| First, … | Đầu tiên |
| Then, … / Next, … / After that, … | Sau đó |
| When …, … | Khi … thì … |
| If …, … | Nếu … thì … |
| Finally, … | Cuối cùng |

**Câu bị động** — `is / are + V3`:
| Chủ động | Bị động |
|---|---|
| The JVM loads the class. | The class **is loaded** by the JVM. |
| Spring creates the bean. | The bean **is created** by Spring. |
| Hibernate sends the query. | The query **is sent** to the database. |

**Ví dụ**
> "**First**, HashMap **calculates** the hash code of the key.
> **Then**, it **uses** the hash to find a bucket.
> **If** two keys are in the same bucket, they **are stored** in a list.
> **When** we call `get()`, it **finds** the bucket and **uses** `equals()` to find the right key."

---

## Dạng 4. Hỏi lý do — "Why …?"

**Câu hỏi hay gặp**
- Why is String immutable?
- Why do we need a connection pool?
- Why did you choose PostgreSQL?
- Why not use EAGER loading?

**Khung trả lời**
| Mẫu | Ví dụ |
|---|---|
| Because … | **Because** creating a connection is slow. |
| We use it **to** + V | We use a pool **to** reuse connections. |
| **so that** … | We cache the data **so that** the page is faster. |
| The reason is (that) … | **The reason is that** it is safer for threads. |
| **If we don't** …, … | **If we don't** use a pool, each request **will** open a new connection. |

⚠️ "Why did you…?" hỏi về **quá khứ** → trả lời quá khứ:
> "We **chose** PostgreSQL because the team **knew** it well."

⚠️ Không dùng cả hai: ❌ ~~Because … so …~~ → chọn **một**.

---

## Dạng 5. Hỏi kinh nghiệm có/không — "Have you ever …?"

**Câu hỏi hay gặp**
- Have you ever worked with Kafka?
- Have you used Docker?
- Have you ever had a production issue?
- Do you have experience with microservices?

**Ngữ pháp quan trọng:**
- Trả lời **có/không** → **hiện tại hoàn thành** (`have + V3`)
- Kể **chi tiết** → chuyển ngay sang **quá khứ đơn** (`V2 / V-ed`)

**Khung trả lời**
```
Yes, I have. In my last project, I used … to … .
No, I haven't used it in a real project. But I know … / I tried it in my own project.
```

**Ví dụ**
> "Yes, I **have**. In my last project, I **used** Docker to run PostgreSQL and Redis for local development. I also **wrote** a Dockerfile for our Spring Boot service."

> "No, I **haven't used** Kafka in production. But I **built** a small demo with Spring Kafka, so I **understand** producers, consumers and partitions."

| Mẫu | Ví dụ |
|---|---|
| I have **experience with / in** + N | I have experience **with** Spring Boot. |
| I **have worked with** X **for** + thời gian | I have worked with Java **for** two years. |
| I **have worked with** X **since** + mốc | I have worked with Java **since** 2023. |

⚠️ Lỗi hay gặp:
- ❌ I have experience about Java. → ✅ experience **with** Java
- ❌ I have used it since two years. → ✅ **for** two years
- ❌ Yes, I have. Last year I have used … → ✅ Last year I **used** … (có mốc thời gian → quá khứ đơn)

---

## Dạng 6. Kể chuyện — "Tell me about a time …"

**Câu hỏi hay gặp**
- Tell me about a time you fixed a difficult bug.
- Describe a challenging project you worked on.
- Give me an example of a performance problem you solved.
- What was the biggest challenge in your last project?
- How did you find the problem?

**Ngữ pháp:** **QUÁ KHỨ ĐƠN** từ đầu đến cuối. Đây là lỗi người Việt hay mắc nhất.

**Khung trả lời (STAR)**
| Phần | Mẫu câu |
|---|---|
| **S**ituation – bối cảnh | In my last project, we **built** … / The system **had** … |
| **T**ask – nhiệm vụ | I **was responsible for** … / My task **was** to … |
| **A**ction – hành động | I **checked** … / I **found** that … / I **changed** … |
| **R**esult – kết quả | After that, the response time **went down** from … to … |
| Bài học (hiện tại) | Now I always … / I **learned** that … |

**Động từ bất quy tắc hay dùng khi kể chuyện**
| Hiện tại | Quá khứ | Nghĩa |
|---|---|---|
| build | **built** | xây |
| find | **found** | tìm ra |
| write | **wrote** | viết |
| choose | **chose** | chọn |
| make | **made** | làm |
| take | **took** | mất (thời gian) |
| go (down/up) | **went** | giảm/tăng |
| have | **had** | có |
| know | **knew** | biết |
| learn | **learned** | học được |
| lead | **led** | dẫn dắt |
| run | **ran** | chạy |
| send | **sent** | gửi |
| think | **thought** | nghĩ |
| become | **became** | trở thành |
| begin | **began** | bắt đầu |

**Ví dụ**
> "In my last project, the order page **was** very slow. It **took** about three seconds.
> I **turned on** the SQL log and **found** 101 queries on one page.
> The reason **was** lazy loading. I **fixed** it with JOIN FETCH.
> After that, the page **took** only 200 milliseconds.
> Now I always **check** the SQL log for list pages."

⚠️ Lỗi hay gặp:
- ❌ Last year I fix a bug. → ✅ Last year I **fixed** a bug.
- ❌ The page is slow, so I check the log. → ✅ The page **was** slow, so I **checked** the log.

---

## Dạng 7. Tình huống giả định — "What would you do if …?"

**Câu hỏi hay gặp**
- What would you do if the API is very slow in production?
- What if the database goes down?
- Imagine a message is processed twice. What happens?
- Suppose you have 10,000 users at the same time. How would you handle it?
- What would you do if you don't agree with your team lead?

**Ngữ pháp:** `would + V` cho hành động giả định; `If + hiện tại, … will + V` cho kết quả có thể xảy ra

**Khung trả lời**
```
First, I would … .
Then, I would … .
If …, I would … .
```

**Ví dụ**
> "**First, I would check** the logs and the monitoring dashboard.
> **Then I would find** which step is slow.
> **If** the problem **is** the database, **I would check** the slow queries.
> **I wouldn't restart** the server before I **find** the cause."

| Mẫu | Nghĩa |
|---|---|
| I would … | Tôi sẽ … (trong tình huống đó) |
| I wouldn't … | Tôi sẽ không … |
| I would probably … | Có lẽ tôi sẽ … |
| It depends on … | Còn tùy vào … |
| If …, it will … | Nếu …, nó sẽ … |
| In that case, … | Trong trường hợp đó, … |

---

## Dạng 8. Thiết kế — "How would you design …?"

**Câu hỏi hay gặp**
- How would you design a URL shortener?
- Design a point system for our booking app.
- How would you handle 1,000 requests per second?
- How would you make this API faster?

**Khung trả lời**
| Bước | Mẫu câu |
|---|---|
| Hỏi lại yêu cầu | Before I start, can I ask some questions? How many users …? |
| Ước lượng | We have about … users, so it is about … requests per second. |
| Thiết kế chính | I would have … services. The client sends a request to … |
| Lưu dữ liệu | I would store … in … because … |
| Vấn đề | One problem is … To solve it, I would … |
| Đánh đổi | The trade-off is … |

---

## Dạng 9. Lựa chọn — "Which … would you choose?"

**Câu hỏi hay gặp**
- Which would you choose, Kafka or RabbitMQ?
- Would you use Redis or a local cache here?
- Should we use microservices for this project?
- Is it a good idea to …?

**Khung trả lời**
```
I would choose X, because … .
But if …, I would choose Y.
It depends on … .
```

> "**I would choose** a local cache **because** it is faster and simpler.
> **But if** we have many pods and the data must be the same everywhere, **I would choose** Redis."

---

## Dạng 10. Câu follow-up (hỏi tiếp, đào sâu)

**Câu người phỏng vấn hay hỏi tiếp — cần nghe ra**
| Câu hỏi | Nghĩa | Cách đáp |
|---|---|---|
| Can you elaborate? / Could you go deeper? | Nói chi tiết hơn | "Sure. For example, …" |
| How exactly did you do that? | Cụ thể làm thế nào | Kể từng bước, quá khứ đơn |
| What was your role? / What did **you** do? | Bạn làm phần nào | "**I** was responsible for … / **I** wrote …" (dùng **I**, không dùng we) |
| Why not …? | Sao không dùng … | "Because … / We considered it, but …" |
| What else? / Anything else? | Còn gì nữa | "Also, … / Another point is …" |
| What would happen if …? | Nếu … thì sao | "It would … / It will …" |
| How did you measure it? | Đo thế nào | "We **used** … to measure …" |
| What was the result? | Kết quả | "The response time **went down** from … to …" |
| What did you learn? | Học được gì | "I **learned** that …" |
| Is that correct? / Are you sure? | Chắc chưa | Nếu đúng: "Yes, because …". Nếu sai: "Sorry, let me correct that. …" |

---

## Dạng 11. Câu hỏi cá nhân, behavioral

| Câu hỏi | Thì | Khung trả lời |
|---|---|---|
| Can you introduce yourself? | Hiện tại + quá khứ | "I'm a Java developer with … years of experience. I **work** with … In my last project, I **built** …" |
| What are your strengths? | Hiện tại đơn | "I **am** good at … For example, …" |
| What is your weakness? | Hiện tại đơn | "My English **is** not strong yet, but I **am** practicing every day." |
| Why do you want this job? | Hiện tại đơn | "Because I **want** to … / I **am** interested in …" |
| Where do you see yourself in 3 years? | will / would like to | "I **would like to** become a senior developer." |
| How do you handle pressure / deadlines? | Hiện tại đơn | "I **break** the work into small tasks and **talk** to my lead early." |
| Tell me about a conflict with a teammate. | Quá khứ đơn | Kể theo STAR |
| Do you have any questions for us? | | "Yes. What **does** a typical day **look** like?" |

---

## Tóm tắt 6 lỗi ngữ pháp người Việt hay mắc

| # | Lỗi | Sai | Đúng |
|---|---|---|---|
| 1 | Quên quá khứ khi kể chuyện | Last month I **fix** a bug. | Last month I **fixed** a bug. |
| 2 | Quên -s ngôi thứ ba | The service **call** the API. | The service **calls** the API. |
| 3 | Quên số nhiều | many **request** | many **requests** |
| 4 | Sai giới từ | experience **about** Java · different **with** | experience **with** · different **from** |
| 5 | for / since | since **two years** | **for** two years · **since** 2023 |
| 6 | Thiếu động từ "be" | It **very** fast. · I **responsible** for … | It **is** very fast. · I **was** responsible for … |

---

## Cách luyện nhanh

1. Mỗi dạng, viết **1 câu trả lời của chính bạn** theo khung.
2. Đọc to, **ghi âm**, nghe lại, kiểm tra **thì** (đặc biệt Dạng 5 và 6 phải dùng quá khứ đơn).
3. Nhờ bạn hoặc dùng AI hỏi ngẫu nhiên 10 câu; với mỗi câu, chỉ cần nhận ra **dạng nào** trong 2 giây rồi trả lời bằng khung tương ứng.

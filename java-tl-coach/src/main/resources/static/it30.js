/* Giáo trình tăng tốc 30 ngày, gộp vào Lộ trình hiện có:
   - IT30.DAY: ngày -> chủ đề từ vựng, case nói, bài đọc
   - IT30.CASES: 30 case (có đáp án mẫu để chấm theo ý chính trong Chat nhanh)
   - IT30.READS: bài đọc hiểu kèm từ khó và câu hỏi
   Từ vựng nằm ở it30-vocab.js (tự sinh từ giao-trinh-1-thang.md). */
(function () {
  const TOPIC = { 1: 1, 2: 18, 3: 16, 4: 2, 5: 17, 6: 3, 8: 21, 9: 23, 10: 22, 11: 7, 12: 6, 13: 24, 15: 8, 16: 10, 17: 11, 18: 4, 19: 5, 20: 12, 22: 9, 23: 14, 24: 25, 25: 13, 26: 15, 27: 19, 28: 20 };
  const REVIEW = { 7: [1, 18, 16, 2, 17, 3], 14: [21, 23, 22, 7, 6, 24], 21: [8, 10, 11, 4, 5, 12], 29: [9, 14, 25, 13, 15, 19, 20], 30: [1, 17, 12, 13, 14, 20] };
  const READ = { 3: 'r10', 6: 'r3', 12: 'r8', 15: 'r6', 17: 'r2', 19: 'r1', 20: 'r5', 23: 'r7', 25: 'r4', 27: 'r9' };

  /* ---------- 30 case nói: [q, qVi, model, modelVi] ---------- */
  const C = [
    ["Introduce yourself in 60 seconds.", "Hãy giới thiệu bản thân trong 60 giây.",
      "I am a Java developer with several years of experience in backend systems. I work mainly with Spring Boot, databases and REST APIs. In my current job I design services, review code and help junior developers. I enjoy solving performance problems and keeping the code clean. I am now looking for a Tech Lead role, where I can guide a team and deliver reliable products.",
      "Tôi là lập trình viên Java với nhiều năm làm backend. Chủ yếu dùng Spring Boot, cơ sở dữ liệu và REST API. Ở công việc hiện tại tôi thiết kế dịch vụ, review code và hỗ trợ người mới. Tôi thích xử lý hiệu năng và giữ code sạch. Giờ tôi tìm vai trò Tech Lead để dẫn dắt nhóm và giao sản phẩm đáng tin cậy."],
    ["Describe your current job and daily routine.", "Hãy mô tả công việc hiện tại và một ngày làm việc của bạn.",
      "I start the day with a short stand-up meeting. Then I work on my tickets, mostly backend features and bug fixes. I review pull requests from my teammates every day. In the afternoon I join design discussions and answer questions from the team. Before I finish, I update the task status and plan the next day.",
      "Tôi bắt đầu ngày bằng họp stand-up ngắn. Sau đó làm các ticket, chủ yếu là tính năng backend và sửa lỗi. Mỗi ngày tôi review pull request của đồng đội. Buổi chiều tôi tham gia thảo luận thiết kế và trả lời câu hỏi của nhóm. Trước khi kết thúc tôi cập nhật trạng thái và lên kế hoạch cho ngày mai."],
    ["What is your biggest technical strength? Give an example.", "Điểm mạnh kỹ thuật lớn nhất của bạn là gì? Cho một ví dụ.",
      "My biggest strength is finding the root cause of performance problems. For example, one API was very slow under high load. I checked the logs and the database queries, and found a missing index. After I added it, the response time dropped from three seconds to under three hundred milliseconds. I like to measure first and then optimize.",
      "Điểm mạnh nhất của tôi là tìm nguyên nhân gốc của vấn đề hiệu năng. Ví dụ một API rất chậm khi tải cao. Tôi xem log và truy vấn, thấy thiếu index. Sau khi thêm, thời gian phản hồi giảm từ ba giây xuống dưới 300 mili giây. Tôi thích đo trước rồi mới tối ưu."],
    ["Describe a project you are proud of.", "Hãy kể về một dự án bạn tự hào.",
      "I am proud of a payment service that I helped build. The goal was to process many transactions safely. I designed the main flow, added retry and monitoring, and wrote the tests. We released it without downtime, and the error rate stayed very low. I learned that clear design and good tests make a project calm and stable.",
      "Tôi tự hào về một dịch vụ thanh toán mà tôi góp phần xây dựng. Mục tiêu là xử lý nhiều giao dịch an toàn. Tôi thiết kế luồng chính, thêm retry và giám sát, rồi viết test. Chúng tôi phát hành không ngừng dịch vụ và tỷ lệ lỗi rất thấp. Tôi học được rằng thiết kế rõ và test tốt giúp dự án ổn định."],
    ["Why do you want to change jobs?", "Vì sao bạn muốn đổi việc?",
      "I have learned a lot in my current company, and I am thankful for that. Now I want a bigger challenge. I would like to lead a team and take more responsibility for design and quality. This role matches my goals, and I think I can contribute from the first month.",
      "Tôi đã học được nhiều ở công ty hiện tại và biết ơn điều đó. Bây giờ tôi muốn thử thách lớn hơn. Tôi muốn dẫn dắt nhóm và chịu trách nhiệm nhiều hơn về thiết kế và chất lượng. Vị trí này phù hợp mục tiêu của tôi và tôi nghĩ có thể đóng góp ngay từ tháng đầu."],
    ["How do you keep your skills up to date?", "Bạn cập nhật kỹ năng bằng cách nào?",
      "I spend about thirty minutes every day on learning. I read technical blogs and release notes, and I try new features in small side projects. I also learn from code reviews and from my teammates. Once a month I share one thing I learned with my team, because teaching helps me remember it.",
      "Mỗi ngày tôi dành khoảng 30 phút để học. Tôi đọc blog kỹ thuật và release notes, thử tính năng mới trong dự án nhỏ. Tôi cũng học từ code review và đồng đội. Mỗi tháng tôi chia sẻ một điều đã học cho nhóm vì dạy lại giúp tôi nhớ lâu."],
    ["Where do you see yourself in three years?", "Ba năm nữa bạn thấy mình ở đâu?",
      "In three years I want to be a strong Tech Lead who can lead a team and deliver important projects. I also want to grow my architecture skills and mentor more people. I am patient, so I focus on learning and results first, and I believe the title will follow.",
      "Ba năm nữa tôi muốn là một Tech Lead giỏi, dẫn dắt nhóm và giao các dự án quan trọng. Tôi cũng muốn nâng kỹ năng kiến trúc và kèm cặp nhiều người hơn. Tôi kiên nhẫn nên ưu tiên học hỏi và kết quả, chức danh sẽ đến sau."],
    ["Explain the difference between a thread and a process to a junior.", "Giải thích cho người mới sự khác nhau giữa thread và process.",
      "A process is a running program with its own memory. A thread is a smaller unit of work inside a process. Threads share the same memory, so they are light and fast to create, but they can cause race conditions. Processes are isolated from each other, so they are safer but heavier. A simple example is a browser: each tab can be a process, and each process has many threads.",
      "Process là chương trình đang chạy với bộ nhớ riêng. Thread là đơn vị công việc nhỏ hơn bên trong process. Các thread dùng chung bộ nhớ nên nhẹ và nhanh nhưng dễ gây race condition. Process tách biệt nhau nên an toàn hơn nhưng nặng hơn. Ví dụ trình duyệt: mỗi tab có thể là một process, mỗi process có nhiều thread."],
    ["How do you review someone else's code?", "Bạn review code của người khác như thế nào?",
      "First I read the description to understand the goal. Then I check the logic, the tests and the edge cases. I also look at naming, readability and security. I give clear and kind comments, and I explain why I suggest a change. I mark small things as optional, so the author can focus on what matters.",
      "Trước tiên tôi đọc mô tả để hiểu mục tiêu. Sau đó kiểm tra logic, test và các trường hợp biên. Tôi cũng xem tên gọi, độ dễ đọc và bảo mật. Tôi góp ý rõ ràng, lịch sự và giải thích lý do. Việc nhỏ tôi đánh dấu là tùy chọn để tác giả tập trung vào điều quan trọng."],
    ["What do you do when a production bug appears at night?", "Bạn làm gì khi có lỗi production vào ban đêm?",
      "First I check the impact and tell the team and the client. I look at the logs and the monitoring to find the cause. If I can, I roll back to the last stable version to reduce the impact. Then I fix the problem with a hotfix and verify it. The next day we write a short postmortem and add a test or an alert so it does not happen again.",
      "Trước hết tôi kiểm tra mức ảnh hưởng và báo cho nhóm và khách hàng. Tôi xem log và giám sát để tìm nguyên nhân. Nếu được tôi rollback về bản ổn định gần nhất để giảm ảnh hưởng. Sau đó sửa bằng hotfix và kiểm tra lại. Hôm sau viết postmortem ngắn và thêm test hoặc cảnh báo để không lặp lại."],
    ["How do you estimate a task you have never done?", "Bạn ước lượng thế nào một việc chưa từng làm?",
      "I split the task into small steps and estimate each step. For the unknown parts, I do a short spike to learn more. Then I give a range, for example three to five days, and I explain the risks. I also add some buffer for testing and review. I update the estimate when I learn something new.",
      "Tôi chia việc thành các bước nhỏ rồi ước lượng từng bước. Với phần chưa biết tôi làm một spike ngắn để hiểu thêm. Sau đó tôi đưa ra một khoảng, ví dụ ba đến năm ngày, và nói rõ rủi ro. Tôi cộng thêm thời gian cho test và review. Có thông tin mới thì cập nhật lại ước lượng."],
    ["Explain REST API to a non-technical manager.", "Giải thích REST API cho quản lý không rành kỹ thuật.",
      "An API is like a waiter in a restaurant. You, the client, tell the waiter what you want, and the waiter brings the order to the kitchen and returns with your food. REST is a common set of rules for this conversation over the internet. It uses simple requests like get, create, update and delete, so different systems can talk to each other in a clear way.",
      "API giống người phục vụ trong nhà hàng. Bạn, khách hàng, nói món cần, người phục vụ chuyển đến bếp rồi mang món về. REST là bộ quy tắc phổ biến cho cuộc trao đổi này qua internet. Nó dùng các yêu cầu đơn giản như lấy, tạo, cập nhật, xóa để các hệ thống khác nhau nói chuyện rõ ràng."],
    ["Why do tests matter? When can you skip them?", "Vì sao test quan trọng? Khi nào có thể bỏ qua?",
      "Tests protect the code when we change it. They find bugs early, so fixing them is cheaper, and they give the team confidence to refactor. I can skip tests only for a quick throwaway prototype or a very small script. For business logic and critical flows, I never skip them, because a bug in production costs much more.",
      "Test bảo vệ code khi chúng ta thay đổi. Chúng tìm lỗi sớm nên sửa rẻ hơn và giúp nhóm tự tin refactor. Tôi chỉ bỏ qua test với bản thử nhanh dùng một lần hoặc script rất nhỏ. Với logic nghiệp vụ và luồng quan trọng tôi không bao giờ bỏ vì lỗi trên production tốn kém hơn nhiều."],
    ["Monolith or microservices? Give your opinion.", "Monolith hay microservices? Hãy nêu ý kiến.",
      "It depends on the team and the product. A monolith is simple to build and deploy, so it is a good start. Microservices help large teams to scale and release independently, but they add complexity in debugging, deployment and monitoring. My opinion is to start with a well-structured monolith and split only when there is a clear need.",
      "Tùy vào nhóm và sản phẩm. Monolith đơn giản để xây dựng và triển khai nên là khởi đầu tốt. Microservices giúp nhóm lớn mở rộng và phát hành độc lập nhưng thêm độ phức tạp khi debug, triển khai và giám sát. Ý kiến của tôi là bắt đầu bằng monolith có cấu trúc tốt và chỉ tách khi thật sự cần."],
    ["Tell me about a time a project failed.", "Hãy kể về một lần dự án thất bại.",
      "In one project we missed the deadline because the requirements kept changing and we did not talk to the client enough. As a result, we delivered late and the client was unhappy. I took responsibility and set up a weekly demo with the client. In the next project this habit helped us catch problems early, and we delivered on time.",
      "Ở một dự án chúng tôi trễ hạn vì yêu cầu liên tục thay đổi và chưa trao đổi đủ với khách hàng. Kết quả là giao trễ và khách không hài lòng. Tôi nhận trách nhiệm và đặt buổi demo hằng tuần với khách. Dự án sau thói quen này giúp phát hiện vấn đề sớm và giao đúng hạn."],
    ["Tell me about a conflict with a teammate.", "Hãy kể về một lần xung đột với đồng đội.",
      "Once a teammate and I disagreed about the design of a module. We both felt strongly. I asked for a short meeting, and we listened to each other and compared the trade-offs. We decided to try a small test with real data. The result supported his idea, so I accepted it. We kept a good relationship and the design was better.",
      "Có lần tôi và một đồng đội bất đồng về thiết kế một module, cả hai đều khá quyết liệt. Tôi đề nghị họp ngắn, hai bên lắng nghe và so sánh đánh đổi. Chúng tôi chọn thử nghiệm nhỏ với dữ liệu thật. Kết quả ủng hộ ý của bạn ấy nên tôi chấp nhận. Quan hệ vẫn tốt và thiết kế tốt hơn."],
    ["A client asks for a new feature the day before release. What do you do?", "Khách hàng đòi thêm tính năng mới ngay trước ngày phát hành. Bạn làm gì?",
      "I stay calm and ask why the feature is needed and how urgent it is. Then I estimate the effort and the risk. If it is small and safe, we can add it with tests. If it is large, I explain the risk of a rushed release and suggest to ship the current version on time and deliver the new feature in the next release. I always confirm the decision in writing.",
      "Tôi giữ bình tĩnh và hỏi vì sao cần tính năng này, gấp đến đâu. Sau đó ước lượng công sức và rủi ro. Nếu nhỏ và an toàn thì thêm cùng test. Nếu lớn tôi giải thích rủi ro của việc phát hành vội, đề xuất phát hành bản hiện tại đúng hạn và giao tính năng mới ở bản sau. Tôi luôn xác nhận quyết định bằng văn bản."],
    ["Your teammate keeps missing deadlines. What do you do?", "Đồng đội liên tục trễ hạn. Bạn làm gì?",
      "First I talk to the person privately and ask what is blocking them. It may be unclear requirements, too much work, or a skill gap. Then we agree on smaller tasks and clear dates, and I offer help or pair programming. I follow up regularly. If the problem continues, I talk to the manager and share facts, not opinions.",
      "Trước tiên tôi nói chuyện riêng và hỏi điều gì đang cản trở. Có thể do yêu cầu chưa rõ, quá nhiều việc hoặc thiếu kỹ năng. Sau đó thống nhất việc nhỏ hơn với ngày rõ ràng, đề nghị giúp hoặc làm cặp. Tôi theo dõi đều đặn. Nếu vẫn kéo dài tôi báo quản lý, nêu sự việc chứ không nêu ý kiến cá nhân."],
    ["You disagree with your manager's technical decision. What do you do?", "Bạn không đồng ý với quyết định kỹ thuật của quản lý. Bạn làm gì?",
      "I ask questions first to understand the reasons, because the manager may know something I do not. Then I share my concern with data, for example the risk and the cost. I suggest an alternative, and I listen to the answer. If the final decision stays the same, I support it and help make it work, and I record the risk.",
      "Trước hết tôi đặt câu hỏi để hiểu lý do vì quản lý có thể biết điều tôi chưa biết. Sau đó nêu mối lo kèm số liệu, ví dụ rủi ro và chi phí. Tôi đề xuất phương án khác và lắng nghe câu trả lời. Nếu quyết định cuối vẫn giữ nguyên, tôi ủng hộ và giúp nó chạy được, đồng thời ghi lại rủi ro."],
    ["How do you explain a delay to a client?", "Bạn giải thích việc chậm tiến độ cho khách hàng thế nào?",
      "I tell the client early and honestly, not at the last minute. I explain the reason in simple words, the impact on the schedule, and what we are doing to fix it. I give a new realistic date and some options, for example to reduce the scope. Then I send regular updates, so the client can trust us.",
      "Tôi báo cho khách sớm và trung thực, không đợi phút chót. Tôi giải thích lý do bằng lời đơn giản, ảnh hưởng đến tiến độ và việc chúng tôi đang làm để khắc phục. Tôi đưa ngày mới thực tế và vài lựa chọn, ví dụ giảm phạm vi. Sau đó gửi cập nhật đều để khách tin tưởng."],
    ["How do you handle a team member who writes poor code?", "Bạn xử lý thế nào với thành viên viết code kém?",
      "I do not blame the person. I use code review to give specific feedback and examples of better code. I share coding standards and a few good practices, and I offer pair programming. I also check whether the task was too hard for the level. Over time I give more responsibility step by step and praise the progress.",
      "Tôi không đổ lỗi cho người đó. Tôi dùng code review để góp ý cụ thể kèm ví dụ code tốt hơn. Tôi chia sẻ quy chuẩn code và vài thực hành tốt, đề nghị làm cặp. Tôi cũng xem việc có quá khó so với trình độ không. Dần dần giao thêm trách nhiệm từng bước và ghi nhận tiến bộ."],
    ["How do you decide what to do first when everything is urgent?", "Khi việc nào cũng gấp, bạn quyết định làm gì trước?",
      "I ask what really has the highest business impact and the nearest deadline. I list the tasks, check the dependencies, and talk to the product owner to set the priority. I also say clearly what will be delayed. Then I focus on one thing at a time and communicate the plan to the team, so nobody is surprised.",
      "Tôi hỏi việc nào thật sự tác động kinh doanh cao nhất và hạn gần nhất. Tôi liệt kê việc, xem phụ thuộc và trao đổi với product owner để đặt ưu tiên. Tôi nói rõ cái gì sẽ bị lùi. Sau đó tập trung từng việc một và báo kế hoạch cho nhóm để không ai bất ngờ."],
    ["How do you mentor a junior developer?", "Bạn kèm cặp lập trình viên mới như thế nào?",
      "I start by learning their goals and level. I give small tasks with clear goals, then review their code with kind and detailed feedback. I explain the reason behind each suggestion. We do pair programming on hard problems, and I let them make decisions and mistakes in a safe way. We have a short one-on-one every week to check progress.",
      "Tôi bắt đầu bằng việc tìm hiểu mục tiêu và trình độ của họ. Tôi giao việc nhỏ có mục tiêu rõ, rồi review code với góp ý chi tiết, nhẹ nhàng. Tôi giải thích lý do cho từng gợi ý. Với vấn đề khó thì làm cặp, và để họ tự quyết định, mắc lỗi trong môi trường an toàn. Mỗi tuần có buổi 1-1 ngắn để xem tiến bộ."],
    ["How do you make sure your team uses AI tools safely?", "Làm sao bảo đảm nhóm dùng công cụ AI an toàn?",
      "We use only approved tools with company-managed accounts. Nobody should paste secrets, customer data or private code into an unapproved tool. Every AI-generated change goes through human review and the same tests and security scans as other code. We also write a short policy, train the team, and check the usage regularly.",
      "Chúng tôi chỉ dùng công cụ đã được duyệt với tài khoản do công ty quản lý. Không ai được dán bí mật, dữ liệu khách hàng hay code riêng tư vào công cụ chưa duyệt. Mọi thay đổi do AI tạo đều qua người review cùng test và quét bảo mật như code khác. Chúng tôi cũng viết chính sách ngắn, đào tạo nhóm và kiểm tra việc sử dụng định kỳ."],
    ["A client asks whether you use AI on their code. How do you answer?", "Khách hỏi bạn có dùng AI trên code của họ không. Bạn trả lời sao?",
      "I answer honestly: yes, we use AI to help development, but with clear rules. We use approved tools and company accounts, and your code is not used to train public models. Every change is checked by a human reviewer and by security scans. If you want, we can show you our policy and the evidence, and we can follow your own rules.",
      "Tôi trả lời trung thực: có, chúng tôi dùng AI hỗ trợ phát triển nhưng theo quy tắc rõ ràng. Chúng tôi dùng công cụ đã duyệt và tài khoản công ty, code của anh/chị không được dùng để huấn luyện mô hình công khai. Mọi thay đổi đều được người review và quét bảo mật. Nếu muốn, chúng tôi có thể cho xem chính sách và bằng chứng, và tuân theo quy định của anh/chị."],
    ["How do you handle technical debt with limited time?", "Bạn xử lý nợ kỹ thuật thế nào khi ít thời gian?",
      "I make it visible first: we keep a list of the shortcuts and their risk. Then we choose the items that hurt the most, for example slow builds or fragile modules. We reserve a fixed part of each sprint, about fifteen percent, to pay the debt back. I also explain the business impact to the manager, so the work gets support.",
      "Trước hết tôi làm cho nó nhìn thấy được: giữ danh sách các đường tắt và rủi ro. Sau đó chọn những mục gây đau nhất, như build chậm hay module mong manh. Chúng tôi dành một phần cố định mỗi sprint, khoảng 15 phần trăm, để trả nợ. Tôi cũng giải thích ảnh hưởng kinh doanh với quản lý để được ủng hộ."],
    ["What does a good Tech Lead do in the first 30 days?", "Tech Lead giỏi làm gì trong 30 ngày đầu?",
      "In the first month I listen and learn. I meet every team member, understand the codebase, the process and the main risks. I look for quick wins, such as a slow build or an unclear review process. I set clear expectations and a simple plan with the manager. I avoid big changes before I understand the context.",
      "Tháng đầu tôi lắng nghe và học. Tôi gặp từng thành viên, tìm hiểu codebase, quy trình và các rủi ro chính. Tôi tìm các thắng lợi nhanh như build chậm hoặc quy trình review chưa rõ. Cùng quản lý tôi đặt kỳ vọng rõ ràng và kế hoạch đơn giản. Tôi tránh thay đổi lớn trước khi hiểu bối cảnh."],
    ["How do you keep quality when the deadline is tight?", "Làm sao giữ chất lượng khi hạn gấp?",
      "I reduce the scope instead of reducing the quality. I talk to the product owner and choose the most important features. I keep the tests for critical flows, and I keep code review, even if it is shorter. We also automate checks in the pipeline. If we must take a shortcut, we write it down and plan to fix it later.",
      "Tôi giảm phạm vi chứ không giảm chất lượng. Tôi trao đổi với product owner và chọn các tính năng quan trọng nhất. Tôi giữ test cho luồng quan trọng và giữ code review dù ngắn hơn. Chúng tôi cũng tự động hóa kiểm tra trong pipeline. Nếu buộc phải đi đường tắt thì ghi lại và lên kế hoạch sửa sau."],
    ["Why should we hire you instead of other candidates?", "Vì sao chúng tôi nên chọn bạn thay vì ứng viên khác?",
      "I combine strong backend skills with real experience in solving production problems and helping a team. I communicate clearly, I take ownership, and I learn fast. I can contribute quickly with code and also help the team improve quality and process. I am very motivated by this role, and I will work hard to deliver results.",
      "Tôi kết hợp kỹ năng backend vững với kinh nghiệm thực tế xử lý vấn đề production và hỗ trợ nhóm. Tôi giao tiếp rõ ràng, nhận trách nhiệm và học nhanh. Tôi có thể đóng góp nhanh bằng code và cũng giúp nhóm cải thiện chất lượng, quy trình. Tôi rất có động lực với vị trí này và sẽ nỗ lực để có kết quả."],
    ["Ask me three questions about our team.", "Hãy hỏi tôi ba câu hỏi về nhóm của chúng tôi.",
      "Could you tell me more about the team structure and how the team works with the product side? What does a typical day look like for this role? How is success measured in the first six months, and what are the biggest challenges right now? Thank you, this helps me understand how I can contribute.",
      "Anh/chị có thể nói thêm về cơ cấu nhóm và cách nhóm phối hợp với bên sản phẩm không? Một ngày làm việc điển hình của vị trí này như thế nào? Thành công được đo thế nào trong sáu tháng đầu và thách thức lớn nhất hiện tại là gì? Cảm ơn, điều này giúp tôi hiểu mình có thể đóng góp ra sao."],
  ];
  // loại câu hỏi (khớp TYPES của app) để Nghe nhận dạng / Luyện nói phân loại đúng
  const CT = ['exp', 'exp', 'exp', 'story', 'exp', 'exp', 'exp', 'cmp', 'how', 'hyp', 'how', 'def', 'why', 'choose', 'story', 'story', 'hyp', 'hyp', 'hyp', 'how', 'how', 'how', 'how', 'how', 'hyp', 'how', 'exp', 'how', 'exp', 'exp'];
  const CASES = C.map((c, i) => ({ n: i + 1, t: CT[i], q: c[0], vi: c[1], a: c[2], av: c[3] }));

  /* ---------- 10 bài đọc: text, từ khó [en, vi], câu hỏi [q, [3 đáp án], đáp án đúng, giải thích] ---------- */
  const READS = [
    { id: 'r1', title: 'A production incident', text: "Last Friday our payment service went down for 22 minutes. The root cause was a configuration change that skipped staging. We rolled back within ten minutes, but some customers were already affected. This week we added an approval step to every production change. Mistakes happen; what matters is how quickly we learn from them.",
      gloss: [['skipped', 'bỏ qua'], ['rolled back', 'quay lại bản trước'], ['affected', 'bị ảnh hưởng'], ['approval step', 'bước phê duyệt'], ['what matters is', 'điều quan trọng là']],
      qs: [["What caused the outage?", ["A hardware failure", "A change that skipped staging", "Too many customers"], 1, "Nguyên nhân gốc là một thay đổi cấu hình bỏ qua môi trường staging."], ["What did the team do to prevent it again?", ["Added an approval step", "Stopped all changes", "Hired more people"], 0, "Họ thêm bước phê duyệt cho mọi thay đổi production."]] },
    { id: 'r2', title: 'Code review is about sharing', text: "A good code review is not about finding mistakes. It is about sharing knowledge. We ask reviewers to explain why they suggest a change, and authors to keep pull requests small. Since we started this habit, our review time dropped by nearly 30 percent, and new joiners learn much faster.",
      gloss: [['reviewer', 'người review'], ['pull request', 'yêu cầu gộp code'], ['habit', 'thói quen'], ['dropped by', 'giảm đi'], ['new joiner', 'người mới vào']],
      qs: [["What is the real purpose of a code review here?", ["Finding mistakes only", "Sharing knowledge", "Checking speed"], 1, "Tác giả nói review là để chia sẻ kiến thức, không chỉ tìm lỗi."], ["What was the result of the new habit?", ["Review time dropped by about 30%", "Fewer pull requests", "More bugs"], 0, "Thời gian review giảm gần 30 phần trăm và người mới học nhanh hơn."]] },
    { id: 'r3', title: 'Technical debt is not always bad', text: "Technical debt is not always bad. Sometimes you take a shortcut to meet a deadline, and that is a fair trade-off. The danger starts when nobody writes it down. We keep a visible list of shortcuts and reserve 15 percent of every sprint to pay them back.",
      gloss: [['shortcut', 'đường tắt'], ['fair', 'hợp lý'], ['trade-off', 'sự đánh đổi'], ['reserve', 'dành riêng'], ['pay back', 'trả lại']],
      qs: [["When does technical debt become dangerous?", ["When nobody records it", "When it is small", "When the deadline is late"], 0, "Nguy hiểm khi không ai ghi lại nó."], ["How does the team pay it back?", ["Once a year", "15% of each sprint", "Only after release"], 1, "Họ dành 15 phần trăm mỗi sprint."]] },
    { id: 'r4', title: 'Questions for an outsourcing partner', text: "When you hire an outsourcing partner, ask three questions. Who can access our code? How is our data stored? Can you show evidence? A reliable partner will welcome these questions. A vendor who avoids them is giving you an answer too.",
      gloss: [['outsourcing', 'thuê ngoài'], ['partner', 'đối tác'], ['evidence', 'bằng chứng'], ['reliable', 'đáng tin cậy'], ['vendor', 'nhà cung cấp'], ['avoid', 'né tránh']],
      qs: [["Which is one of the three questions?", ["How much does it cost?", "Who can access our code?", "How many developers do you have?"], 1, "Câu hỏi đầu là ai được truy cập code của chúng ta."], ["What does it mean if a vendor avoids the questions?", ["They are busy", "That behaviour is also an answer", "They are expensive"], 1, "Việc né tránh cũng là một câu trả lời: đáng ngờ."]] },
    { id: 'r5', title: 'A better hiring question', text: "I stopped asking candidates to name their biggest strength. Instead I ask: Tell me about a decision you made that your team disagreed with. The answer shows how they listen, how they explain, and whether they can accept being wrong. Technical skill is the entry ticket; judgement is what we hire for.",
      gloss: [['candidate', 'ứng viên'], ['disagree', 'không đồng ý'], ['accept', 'chấp nhận'], ['entry ticket', 'điều kiện đầu vào'], ['judgement', 'khả năng phán đoán']],
      qs: [["What does the new question show?", ["Salary expectation", "How they listen, explain and accept being wrong", "Their favourite language"], 1, "Câu trả lời cho thấy cách họ lắng nghe, giải thích và chấp nhận sai."], ["According to the author, what do they hire for?", ["Judgement", "Years of experience", "Certificates"], 0, "Kỹ năng kỹ thuật chỉ là vé vào cửa; họ tuyển vì khả năng phán đoán."]] },
    { id: 'r6', title: 'Before you split a monolith', text: "We split our monolith into twelve microservices last year. Deployments became faster, but debugging became harder. A single request now crosses five services, and one slow call can slow everything down. Before you split, make sure you can trace a request from start to finish.",
      gloss: [['monolith', 'hệ thống nguyên khối'], ['deployment', 'việc triển khai'], ['debugging', 'gỡ lỗi'], ['cross', 'đi qua'], ['trace', 'truy vết']],
      qs: [["What became harder after the split?", ["Deployment", "Debugging", "Writing code"], 1, "Triển khai nhanh hơn nhưng debug khó hơn."], ["What is the advice at the end?", ["Never split", "Be able to trace a request first", "Use more services"], 1, "Trước khi tách, hãy chắc bạn truy vết được một request từ đầu đến cuối."]] },
    { id: 'r7', title: 'AI assistants and code safety', text: "Many teams now use AI assistants to write code faster. The speed is real, but so are the risks. Code can contain hidden bugs or copy unsafe patterns, and private data can leak through a careless prompt. Our rule is simple: use approved tools only, never paste secrets, and review every generated change like any other code.",
      gloss: [['assistant', 'trợ lý'], ['hidden', 'ẩn'], ['unsafe', 'không an toàn'], ['leak', 'rò rỉ'], ['careless', 'bất cẩn'], ['prompt', 'câu lệnh gửi cho AI']],
      qs: [["What is one risk mentioned?", ["Private data can leak through a prompt", "AI is too slow", "AI cannot write Java"], 0, "Dữ liệu riêng tư có thể rò rỉ qua câu lệnh bất cẩn."], ["How should AI-generated code be treated?", ["Trusted without checks", "Reviewed like any other code", "Used only at night"], 1, "Phải review như mọi đoạn code khác."]] },
    { id: 'r8', title: 'Why the API was slow', text: "Our search API took four seconds to answer. We did not guess; we measured. The profile showed that 80 percent of the time went to one database query without an index. After adding the index and caching the result for one minute, the response time fell to 120 milliseconds. Always find the bottleneck before you optimize.",
      gloss: [['guess', 'đoán'], ['measure', 'đo'], ['profile', 'bản đo hiệu năng'], ['bottleneck', 'nút thắt cổ chai'], ['optimize', 'tối ưu']],
      qs: [["What was the main cause of the slow response?", ["A query without an index", "A slow network", "Too many users"], 0, "Khoảng 80 phần trăm thời gian nằm ở một truy vấn thiếu index."], ["What is the lesson?", ["Guess and try", "Find the bottleneck before optimizing", "Buy a bigger server"], 1, "Phải tìm nút thắt trước khi tối ưu."]] },
    { id: 'r9', title: 'Talking about salary', text: "Many engineers feel uncomfortable discussing salary. A simple approach helps. First, research the market range for the role. Then share a range, not a single number, and explain the value you bring. If the offer is lower than expected, ask politely whether there is room to negotiate, or whether other benefits can balance it. Stay calm and professional.",
      gloss: [['uncomfortable', 'không thoải mái'], ['range', 'khoảng giá trị'], ['value', 'giá trị'], ['negotiate', 'thương lượng'], ['benefits', 'phúc lợi'], ['balance', 'cân bằng']],
      qs: [["What should you share about salary?", ["One fixed number", "A range", "Nothing at all"], 1, "Nên đưa một khoảng, không phải một con số cố định."], ["If the offer is lower than expected, what can you do?", ["Refuse immediately", "Ask politely if there is room to negotiate", "Accept silently"], 1, "Hỏi lịch sự xem có thể thương lượng hoặc bù bằng phúc lợi."]] },
    { id: 'r10', title: 'Why I share my opinion with reasons', text: "In meetings, I try to give my opinion with a reason. For example, I say: In my experience, a queue is better here, because it protects the database during peak traffic. The downside is extra complexity. This way, people can agree, disagree or add facts. A clear reason turns an argument into a discussion.",
      gloss: [['opinion', 'ý kiến'], ['in my experience', 'theo kinh nghiệm của tôi'], ['peak traffic', 'lưu lượng cao điểm'], ['downside', 'nhược điểm'], ['argument', 'cuộc tranh cãi']],
      qs: [["Why is a queue better in the example?", ["It is cheaper", "It protects the database in peak traffic", "It is simpler"], 1, "Hàng đợi bảo vệ cơ sở dữ liệu lúc cao điểm."], ["What does a clear reason change?", ["An argument becomes a discussion", "Meetings get longer", "Nothing"], 0, "Lý do rõ biến tranh cãi thành thảo luận."]] },
  ];

  /* ---------- ánh xạ ngày ---------- */
  const DAY = {};
  for (let d = 1; d <= 30; d++) DAY[d] = { topic: TOPIC[d] || 0, review: REVIEW[d] || null, c: d, read: READ[d] || '' };

  window.IT30 = { DAY, CASES, READS, TOPIC, REVIEW };

  /* ---------- gộp vào kho có sẵn ---------- */
  // 1) Từ vựng: group "IT30 · Dn Tên", id từ 3000. Giữ đủ 500 từ để mỗi chủ đề trọn vẹn, kể cả từ trùng bộ A2/B1/B2
  (function () {
    const V = window.IT30_V || []; if (!window.VOCAB) return;
    let id = 3000;
    window.IT30.TOPICS = V.map(t => ({ id: t[0], title: t[1], group: 'IT30 · D' + t[0] + ' ' + t[1], total: t[2].length, ids: [] }));
    V.forEach((t, i) => t[2].forEach(w => {
      const X = (window.IT30_EX || {})[w[0]] || [];
      window.VOCAB.push({ en: w[0], vi: w[1], ex: X[0] || '', col: X[1] || '', group: window.IT30.TOPICS[i].group, kind: 'word', level: 'IT', id: id });
      window.IT30.TOPICS[i].ids.push(id++);
    }));
  })();
  // 2) Case nói: thêm vào QUESTIONS + đáp án để chấm trong Hỏi đáp nhanh và có mặt ở Câu hỏi & đáp án
  (function () {
    const W = window; W.ANS_SHORT = W.ANS_SHORT || {}; W.ANS_VI = W.ANS_VI || {}; W.Q_VI = W.Q_VI || {};
    const have = new Set((W.QUESTIONS || []).map(q => q.q));
    CASES.forEach(c => {
      if (!have.has(c.q)) W.QUESTIONS.push({ q: c.q, t: c.t, g: 'c30' });
      else { const x = W.QUESTIONS.find(q => q.q === c.q); if (x && !x.g) x.g = 'c30'; }
      if (typeof ANS !== 'undefined' && !ANS[c.q]) ANS[c.q] = c.a;
      if (!W.ANS_SHORT[c.q]) W.ANS_SHORT[c.q] = c.a;
      if (!W.ANS_VI[c.q]) W.ANS_VI[c.q] = c.av;
      if (!W.Q_VI[c.q]) W.Q_VI[c.q] = c.vi;
    });
  })();
})();

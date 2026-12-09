window.EXPL_2 = {
 "How does lazy loading work in Hibernate?": [
  {
   "en": "Hibernate does not load related data at first.",
   "vi": "Hibernate không tải dữ liệu liên quan ngay từ đầu.",
   "tpl": "X does not + verb + Y at first",
   "parts": [
    [
     "does not load",
     "không tải"
    ],
    [
     "related data",
     "dữ liệu liên quan"
    ],
    [
     "at first",
     "lúc đầu"
    ]
   ],
   "note": "Dùng thì hiện tại đơn vì đây là cách Hibernate luôn hoạt động. Phủ định: chủ ngữ + does not + động từ nguyên mẫu (load, không phải loads). 'at first' đứng cuối câu để chỉ thời điểm."
  },
  {
   "en": "It puts a proxy there.",
   "vi": "Nó đặt một proxy ở đó.",
   "tpl": "X puts a … there",
   "parts": [
    [
     "puts",
     "đặt"
    ],
    [
     "a proxy",
     "một đối tượng đại diện (proxy)"
    ],
    [
     "there",
     "ở đó (thay cho chỗ của dữ liệu)"
    ]
   ],
   "note": "'It' là Hibernate (chủ ngữ số ít) nên động từ thêm -s: puts. 'a proxy' là vật thay thế tạm; 'there' nói rõ vị trí nên không cần thêm giới từ."
  },
  {
   "en": "It runs a query when we use the data.",
   "vi": "Nó chạy một query khi chúng ta dùng dữ liệu.",
   "tpl": "X runs a … when we + verb",
   "parts": [
    [
     "runs a query",
     "chạy một câu truy vấn"
    ],
    [
     "when we use",
     "khi chúng ta dùng"
    ],
    [
     "the data",
     "dữ liệu đó"
    ]
   ],
   "note": "'when' nối hai ý: chuyện gì xảy ra (runs a query) và lúc nào (we use the data). Cả hai vế đều dùng hiện tại đơn vì là quy tắc chung; 'when' không đi với will."
  }
 ],
 "How does Spring create a bean?": [
  {
   "en": "At startup, Spring scans classes with annotations like Service and Component.",
   "vi": "Lúc khởi động, Spring quét các class có annotation như Service và Component.",
   "tpl": "At …, X scans … with …",
   "parts": [
    [
     "At startup",
     "lúc khởi động"
    ],
    [
     "scans classes",
     "quét các class"
    ],
    [
     "with annotations like",
     "có annotation như"
    ]
   ],
   "note": "'At + thời điểm' đặt đầu câu, sau đó có dấu phẩy. 'with annotations' = có gắn annotation; 'like' = chẳng hạn như, đưa ví dụ. Spring là chủ ngữ số ít nên scans có -s."
  },
  {
   "en": "It creates the objects and injects the dependencies.",
   "vi": "Nó tạo các object và inject các dependency.",
   "tpl": "X creates … and injects …",
   "parts": [
    [
     "creates the objects",
     "tạo các object"
    ],
    [
     "injects",
     "tiêm (đưa vào)"
    ],
    [
     "the dependencies",
     "các thành phần phụ thuộc"
    ]
   ],
   "note": "Hai động từ cùng chủ ngữ 'It' nên nối bằng 'and', cả hai đều thêm -s (creates, injects). Thứ tự đúng với trình tự thực tế: tạo trước, inject sau."
  },
  {
   "en": "By default, each bean is a singleton.",
   "vi": "Mặc định, mỗi bean là một singleton.",
   "tpl": "By default, each … is a …",
   "parts": [
    [
     "By default",
     "mặc định"
    ],
    [
     "each bean",
     "mỗi bean"
    ],
    [
     "a singleton",
     "chỉ có một instance duy nhất"
    ]
   ],
   "note": "'By default' là cụm mở đầu cố định, nghĩa là nếu không cấu hình gì thêm. 'each' đi với danh từ số ít nên dùng 'is' và 'a singleton' (không phải are/singletons)."
  }
 ],
 "Why is String immutable?": [
  {
   "en": "String is immutable for safety and speed.",
   "vi": "String là immutable để an toàn và nhanh.",
   "tpl": "X is … for A and B",
   "parts": [
    [
     "is immutable",
     "bất biến, không đổi được"
    ],
    [
     "for safety",
     "vì mục đích an toàn"
    ],
    [
     "and speed",
     "và tốc độ"
    ]
   ],
   "note": "'for + danh từ' nói lý do/mục đích. Danh từ safety và speed đứng song song, nối bằng 'and'. Cấu trúc ngắn: X is + tính từ + for + lý do."
  },
  {
   "en": "Many threads can share it safely.",
   "vi": "Nhiều thread có thể dùng chung nó một cách an toàn.",
   "tpl": "Many … can + verb + … safely",
   "parts": [
    [
     "Many threads",
     "nhiều luồng"
    ],
    [
     "can share it",
     "có thể dùng chung nó"
    ],
    [
     "safely",
     "một cách an toàn"
    ]
   ],
   "note": "'can' + động từ nguyên mẫu (share), không thêm -s dù 'threads' hay 'it'. Trạng từ safely (tính từ safe + ly) đứng cuối câu để bổ nghĩa cho động từ."
  },
  {
   "en": "It is a safe HashMap key, as its hash code is stable.",
   "vi": "Nó là một key an toàn cho HashMap, vì hash code của nó ổn định.",
   "tpl": "It is a … key, as + clause",
   "parts": [
    [
     "a safe HashMap key",
     "key an toàn cho HashMap"
    ],
    [
     "as",
     "vì (giống because)"
    ],
    [
     "hash code is stable",
     "hash code ổn định"
    ]
   ],
   "note": "'as' ở đây nghĩa là 'vì', giống because nhưng ngắn hơn; sau nó là một mệnh đề đầy đủ (its hash code is stable). 'HashMap key' là danh từ ghép: danh từ đứng trước bổ nghĩa cho danh từ đứng sau."
  }
 ],
 "Why do we need a connection pool?": [
  {
   "en": "Opening a database connection is slow.",
   "vi": "Mở một database connection thì chậm.",
   "tpl": "Opening … is + adjective",
   "parts": [
    [
     "Opening a connection",
     "việc mở một kết nối"
    ],
    [
     "database connection",
     "kết nối tới database"
    ],
    [
     "is slow",
     "thì chậm"
    ]
   ],
   "note": "Khi muốn dùng một hành động làm chủ ngữ, ta đổi động từ thành dạng -ing (Opening). Chủ ngữ -ing được xem là số ít nên dùng 'is'."
  },
  {
   "en": "A pool reuses connections, so the API is faster.",
   "vi": "Một pool dùng lại các connection, nên API nhanh hơn.",
   "tpl": "A … reuses …, so + clause",
   "parts": [
    [
     "reuses connections",
     "dùng lại các kết nối"
    ],
    [
     "so",
     "nên, vì vậy"
    ],
    [
     "faster",
     "nhanh hơn"
    ]
   ],
   "note": "'so' nối kết quả: nguyên nhân (reuses connections) rồi mới đến kết quả (the API is faster). Trước 'so' có dấu phẩy. 'faster' là so sánh hơn của fast (thêm -er)."
  },
  {
   "en": "It also limits connections, so the database is not overloaded.",
   "vi": "Nó cũng giới hạn số connection, nên database không bị quá tải.",
   "tpl": "It also limits …, so + clause (negative)",
   "parts": [
    [
     "also limits",
     "cũng giới hạn"
    ],
    [
     "so",
     "nên"
    ],
    [
     "is not overloaded",
     "không bị quá tải"
    ]
   ],
   "note": "'also' đứng giữa chủ ngữ và động từ. 'is not overloaded' là câu bị động (be + quá khứ phân từ): database không tự quá tải mà bị tải quá mức. 'so' lại nối kết quả như câu trước."
  }
 ],
 "Why did you choose PostgreSQL?": [
  {
   "en": "We chose it because it is reliable and free.",
   "vi": "Chúng tôi chọn nó vì nó đáng tin cậy và miễn phí.",
   "tpl": "We + past verb + it because it is … and …",
   "parts": [
    [
     "We chose it",
     "chúng tôi đã chọn nó"
    ],
    [
     "because",
     "vì"
    ],
    [
     "reliable and free",
     "đáng tin cậy và miễn phí"
    ]
   ],
   "note": "Chuyện đã xảy ra trong quá khứ nên dùng 'chose' (quá khứ của choose). Sau 'because' là một mệnh đề đầy đủ (it is …) nên phải có chủ ngữ và động từ; hai tính từ nối bằng 'and'."
  },
  {
   "en": "It supports transactions and JSON well.",
   "vi": "Nó hỗ trợ transaction và JSON tốt.",
   "tpl": "X supports A and B well",
   "parts": [
    [
     "supports",
     "hỗ trợ"
    ],
    [
     "transactions and JSON",
     "transaction và JSON"
    ],
    [
     "well",
     "tốt"
    ]
   ],
   "note": "Dùng hiện tại đơn vì PostgreSQL hiện vẫn có tính năng này. 'well' là trạng từ của good, đứng cuối câu để nói mức độ tốt của việc hỗ trợ."
  },
  {
   "en": "Our team already knew it, so we started fast.",
   "vi": "Team chúng tôi đã biết nó rồi, nên chúng tôi bắt đầu nhanh.",
   "tpl": "Our team already knew it, so we + past verb + fast",
   "parts": [
    [
     "already knew",
     "đã biết từ trước"
    ],
    [
     "so",
     "nên"
    ],
    [
     "started fast",
     "bắt đầu nhanh"
    ]
   ],
   "note": "'knew' là quá khứ của know; 'already' đứng trước động từ chính. 'so' nối kết quả (started fast). 'fast' vừa là tính từ vừa là trạng từ nên không thêm -ly."
  }
 ],
 "Why not use eager loading?": [
  {
   "en": "Eager loading always loads related data, even if not needed.",
   "vi": "Eager loading luôn tải dữ liệu liên quan, kể cả khi không cần.",
   "tpl": "X always loads …, even if not needed",
   "parts": [
    [
     "always loads",
     "luôn luôn tải"
    ],
    [
     "related data",
     "dữ liệu liên quan"
    ],
    [
     "even if not needed",
     "kể cả khi không cần"
    ]
   ],
   "note": "'always' đứng trước động từ. 'even if' = kể cả khi; phần sau là câu rút gọn của 'even if it is not needed', được bỏ bớt 'it is' cho ngắn gọn."
  },
  {
   "en": "It makes extra queries and uses more memory.",
   "vi": "Nó tạo thêm query và dùng nhiều bộ nhớ hơn.",
   "tpl": "It makes … and uses …",
   "parts": [
    [
     "makes extra queries",
     "tạo thêm các truy vấn"
    ],
    [
     "uses more memory",
     "dùng nhiều bộ nhớ hơn"
    ],
    [
     "extra",
     "thêm"
    ]
   ],
   "note": "Hai động từ cùng chủ ngữ 'It' nên cùng thêm -s: makes, uses. 'more + danh từ không đếm được' (memory) = nhiều hơn; 'extra' đứng trước danh từ."
  },
  {
   "en": "I prefer lazy loading with a join fetch.",
   "vi": "Tôi thích lazy loading kèm join fetch hơn.",
   "tpl": "I prefer … with …",
   "parts": [
    [
     "I prefer",
     "tôi thích hơn"
    ],
    [
     "lazy loading",
     "tải lười (khi cần mới tải)"
    ],
    [
     "with a join fetch",
     "kèm một join fetch"
    ]
   ],
   "note": "'prefer' đã có nghĩa 'thích hơn' nên không cần thêm 'more'. 'with' nối công cụ đi kèm: lazy loading là cách chính, join fetch là phần bổ sung khi cần."
  }
 ],
 "Why do we use a cache?": [
  {
   "en": "We use a cache to read data faster.",
   "vi": "Chúng tôi dùng cache để đọc dữ liệu nhanh hơn.",
   "tpl": "We use … to + verb",
   "parts": [
    [
     "We use a cache",
     "chúng tôi dùng cache"
    ],
    [
     "to read",
     "để đọc"
    ],
    [
     "faster",
     "nhanh hơn"
    ]
   ],
   "note": "'to + động từ nguyên mẫu' nói mục đích (để làm gì). Đừng dùng 'for read'. 'faster' bổ nghĩa cho 'read' nên đặt sau cùng."
  },
  {
   "en": "It also reduces the load on the database.",
   "vi": "Nó cũng giảm tải cho database.",
   "tpl": "It also reduces the … on …",
   "parts": [
    [
     "also",
     "cũng"
    ],
    [
     "reduces",
     "giảm"
    ],
    [
     "the load on the database",
     "tải trên database"
    ]
   ],
   "note": "Động từ reduces có -s vì chủ ngữ 'It' số ít. 'load on' là cặp từ đi cùng nhau: tải đặt lên thứ gì thì dùng 'on'. 'the' vì ta nói đến database cụ thể của mình."
  },
  {
   "en": "We use it for data that changes rarely.",
   "vi": "Chúng tôi dùng nó cho dữ liệu ít thay đổi.",
   "tpl": "We use it for + noun that + verb rarely",
   "parts": [
    [
     "use it for",
     "dùng nó cho"
    ],
    [
     "data that changes",
     "dữ liệu mà thay đổi"
    ],
    [
     "rarely",
     "hiếm khi"
    ]
   ],
   "note": "'that' nối danh từ với mô tả về nó (dữ liệu nào? dữ liệu thay đổi ít). 'data' là danh từ không đếm được, xem như số ít nên 'changes' có -s. 'rarely' đứng sau động từ."
  }
 ],
 "Why is a duplicate message a problem?": [
  {
   "en": "A duplicate message can run the same action twice.",
   "vi": "Một message trùng lặp có thể chạy cùng một hành động hai lần.",
   "tpl": "A … can + verb + the same … twice",
   "parts": [
    [
     "A duplicate message",
     "một message trùng lặp"
    ],
    [
     "can run",
     "có thể chạy"
    ],
    [
     "the same action twice",
     "cùng một hành động hai lần"
    ]
   ],
   "note": "'can' + động từ nguyên mẫu (run). 'duplicate' đứng trước 'message' làm tính từ. 'twice' = hai lần, đứng cuối câu. 'the same' đi với danh từ để chỉ 'y hệt'."
  },
  {
   "en": "For example, we can charge a customer two times.",
   "vi": "Ví dụ, chúng tôi có thể tính tiền khách hàng hai lần.",
   "tpl": "For example, we can + verb + … two times",
   "parts": [
    [
     "For example",
     "ví dụ"
    ],
    [
     "charge a customer",
     "tính tiền (trừ tiền) khách hàng"
    ],
    [
     "two times",
     "hai lần"
    ]
   ],
   "note": "'For example' mở đầu câu rồi có dấu phẩy để đưa ví dụ cụ thể. 'can' cho khả năng xảy ra; 'charge' giữ nguyên dạng. 'two times' giống 'twice'."
  },
  {
   "en": "So I make the consumer idempotent with a unique message ID.",
   "vi": "Vì vậy tôi làm cho consumer idempotent bằng một message ID duy nhất.",
   "tpl": "So I make … + adjective with …",
   "parts": [
    [
     "So",
     "vì vậy, nên"
    ],
    [
     "make the consumer idempotent",
     "làm cho consumer idempotent"
    ],
    [
     "with a unique message ID",
     "bằng một message ID duy nhất"
    ]
   ],
   "note": "'So' đầu câu = vì vậy, nói giải pháp sau vấn đề. 'make + danh từ + tính từ' = làm cho cái gì trở nên như thế nào. 'with' chỉ công cụ/cách dùng (ID duy nhất)."
  }
 ],
 "Why did you migrate to Spring Boot 3?": [
  {
   "en": "Spring Boot 2 was reaching the end of support.",
   "vi": "Spring Boot 2 sắp hết thời gian hỗ trợ.",
   "tpl": "X was + verb-ing + the end of …",
   "parts": [
    [
     "was reaching",
     "đang đi đến"
    ],
    [
     "the end of support",
     "hết hỗ trợ"
    ],
    [
     "Spring Boot 2",
     "Spring Boot phiên bản 2"
    ]
   ],
   "note": "'was reaching' là thì quá khứ tiếp diễn: lúc đó việc sắp hết hỗ trợ đang diễn ra dần. Cấu trúc: was/were + động từ-ing. Dùng quá khứ vì ta kể về lúc quyết định migrate."
  },
  {
   "en": "We also wanted Java 17 and better security.",
   "vi": "Chúng tôi cũng muốn Java 17 và bảo mật tốt hơn.",
   "tpl": "We also wanted A and B",
   "parts": [
    [
     "also wanted",
     "cũng muốn"
    ],
    [
     "Java 17",
     "Java phiên bản 17"
    ],
    [
     "better security",
     "bảo mật tốt hơn"
    ]
   ],
   "note": "'wanted' là quá khứ của want (thêm -ed). 'wanted + danh từ' nghĩa là muốn có thứ gì. 'better' là so sánh hơn của good, đứng trước danh từ security."
  },
  {
   "en": "The biggest change was javax to jakarta.",
   "vi": "Thay đổi lớn nhất là từ javax sang jakarta.",
   "tpl": "The biggest … was … to …",
   "parts": [
    [
     "The biggest change",
     "thay đổi lớn nhất"
    ],
    [
     "was",
     "là (quá khứ)"
    ],
    [
     "javax to jakarta",
     "từ javax sang jakarta"
    ]
   ],
   "note": "'the + biggest' là so sánh nhất (big thành biggest, gấp đôi phụ âm cuối). 'was' vì chuyện đã xảy ra. 'A to B' mô tả sự chuyển từ cái cũ sang cái mới."
  }
 ],
 "Have you ever worked with Kafka?": [
  {
   "en": "Yes, I have used Kafka for about three years.",
   "vi": "Có, tôi đã dùng Kafka khoảng ba năm.",
   "tpl": "Yes, I have + past participle + … for + time",
   "parts": [
    [
     "I have used",
     "tôi đã dùng (đến nay)"
    ],
    [
     "Kafka",
     "Kafka"
    ],
    [
     "for about three years",
     "trong khoảng ba năm"
    ]
   ],
   "note": "Hiện tại hoàn thành (have + used) nói trải nghiệm kéo dài đến bây giờ. 'for + khoảng thời gian' cho biết bao lâu; 'about' = khoảng. Không dùng quá khứ đơn vì bạn vẫn có kinh nghiệm đó."
  },
  {
   "en": "I built producers and consumers for order events.",
   "vi": "Tôi đã xây producer và consumer cho các order event.",
   "tpl": "I + past verb + A and B for …",
   "parts": [
    [
     "I built",
     "tôi đã xây dựng"
    ],
    [
     "producers and consumers",
     "producer và consumer"
    ],
    [
     "for order events",
     "cho các sự kiện đơn hàng"
    ]
   ],
   "note": "'built' là quá khứ bất quy tắc của build. Dùng quá khứ đơn vì đây là việc đã làm xong, đã hoàn tất trong dự án. 'for' + danh từ chỉ mục đích sử dụng."
  },
  {
   "en": "I also handled retries and a dead-letter topic.",
   "vi": "Tôi cũng xử lý retry và một dead-letter topic.",
   "tpl": "I also + past verb + A and B",
   "parts": [
    [
     "also handled",
     "cũng xử lý"
    ],
    [
     "retries",
     "các lần thử lại"
    ],
    [
     "a dead-letter topic",
     "topic chứa message lỗi"
    ]
   ],
   "note": "'also' đứng trước động từ chính (handled). Dùng quá khứ vì là công việc đã làm. 'dead-letter' là hai từ nối bằng dấu gạch ngang để thành một tính từ đứng trước 'topic'."
  }
 ],
 "Have you used Docker?": [
  {
   "en": "Yes, I use Docker every day.",
   "vi": "Có, tôi dùng Docker mỗi ngày.",
   "tpl": "Yes, I use … every day",
   "parts": [
    [
     "I use",
     "tôi dùng"
    ],
    [
     "Docker",
     "Docker"
    ],
    [
     "every day",
     "mỗi ngày"
    ]
   ],
   "note": "Hiện tại đơn dùng cho thói quen lặp lại. 'every day' (hai từ) là trạng từ chỉ tần suất, đứng cuối câu."
  },
  {
   "en": "I write Dockerfiles for our Spring Boot services.",
   "vi": "Tôi viết Dockerfile cho các Spring Boot service của chúng tôi.",
   "tpl": "I write … for our …",
   "parts": [
    [
     "I write Dockerfiles",
     "tôi viết Dockerfile"
    ],
    [
     "for our",
     "cho (của chúng tôi)"
    ],
    [
     "Spring Boot services",
     "các service Spring Boot"
    ]
   ],
   "note": "Hiện tại đơn vì là công việc thường xuyên. 'for' = dành cho. 'our' (của chúng tôi) đứng trước danh từ; 'Spring Boot' bổ nghĩa cho 'services' nên đặt trước."
  },
  {
   "en": "I use Docker Compose to run Kafka on my laptop.",
   "vi": "Tôi dùng Docker Compose để chạy Kafka trên laptop của tôi.",
   "tpl": "I use … to run … on my …",
   "parts": [
    [
     "I use Docker Compose",
     "tôi dùng Docker Compose"
    ],
    [
     "to run Kafka",
     "để chạy Kafka"
    ],
    [
     "on my laptop",
     "trên laptop của tôi"
    ]
   ],
   "note": "'to + run' chỉ mục đích (để chạy). Giới từ 'on' dùng cho máy tính/thiết bị (on my laptop). Thứ tự: công cụ, mục đích, nơi chạy."
  }
 ],
 "Have you ever had a production issue?": [
  {
   "en": "Yes, last year our API was very slow at night.",
   "vi": "Có, năm ngoái API của chúng tôi rất chậm vào ban đêm.",
   "tpl": "Yes, last year + subject + was very + adjective + at night",
   "parts": [
    [
     "last year",
     "năm ngoái"
    ],
    [
     "was very slow",
     "rất chậm"
    ],
    [
     "at night",
     "vào ban đêm"
    ]
   ],
   "note": "'last year' là mốc thời gian đã qua nên dùng quá khứ (was). 'very' đứng trước tính từ để nhấn mạnh. 'at night' dùng 'at', không dùng 'in'."
  },
  {
   "en": "I found a slow query in the logs.",
   "vi": "Tôi tìm thấy một slow query trong log.",
   "tpl": "I found … in the …",
   "parts": [
    [
     "I found",
     "tôi đã tìm thấy"
    ],
    [
     "a slow query",
     "một câu truy vấn chậm"
    ],
    [
     "in the logs",
     "trong các file log"
    ]
   ],
   "note": "'found' là quá khứ bất quy tắc của find. 'in the logs' = ở bên trong log. Câu này kể bước đầu tiên của chuỗi hành động nên dùng quá khứ đơn."
  },
  {
   "en": "I added an index and fixed it in two hours.",
   "vi": "Tôi thêm một index và sửa xong trong hai giờ.",
   "tpl": "I added … and fixed it in + time",
   "parts": [
    [
     "I added an index",
     "tôi đã thêm index"
    ],
    [
     "fixed it",
     "sửa nó"
    ],
    [
     "in two hours",
     "trong hai giờ"
    ]
   ],
   "note": "Hai động từ quá khứ cùng chủ ngữ nối bằng 'and' (added, fixed); chỉ nói chủ ngữ một lần. 'in + khoảng thời gian' = mất bao lâu thì xong."
  }
 ],
 "Do you have experience with microservices?": [
  {
   "en": "Yes, I worked on a system with ten services for four years.",
   "vi": "Có, tôi đã làm trong một hệ thống có mười service trong bốn năm.",
   "tpl": "Yes, I worked on … with … for + time",
   "parts": [
    [
     "worked on",
     "làm việc trên (dự án)"
    ],
    [
     "a system with ten services",
     "hệ thống có mười service"
    ],
    [
     "for four years",
     "trong bốn năm"
    ]
   ],
   "note": "'work on' + dự án/hệ thống. Quá khứ đơn vì thời gian đó đã kết thúc. 'with' sau danh từ mô tả hệ thống có gì (ten services). 'for + số năm' chỉ thời lượng."
  },
  {
   "en": "I designed some APIs and used Kafka for events.",
   "vi": "Tôi đã thiết kế vài API và dùng Kafka cho các event.",
   "tpl": "I designed … and used … for …",
   "parts": [
    [
     "designed some APIs",
     "thiết kế vài API"
    ],
    [
     "used Kafka",
     "dùng Kafka"
    ],
    [
     "for events",
     "cho các sự kiện"
    ]
   ],
   "note": "Hai động từ quá khứ (designed, used) đều thêm -ed và nối bằng 'and'. 'some' = vài, dùng trước danh từ số nhiều. 'for' chỉ mục đích dùng Kafka."
  },
  {
   "en": "I also handled tracing.",
   "vi": "Tôi cũng xử lý tracing.",
   "tpl": "I also + past verb + …",
   "parts": [
    [
     "I also handled",
     "tôi cũng xử lý"
    ],
    [
     "tracing",
     "theo dõi luồng gọi (tracing)"
    ]
   ],
   "note": "'also' nằm giữa chủ ngữ và động từ chính; dùng để thêm một việc nữa. 'tracing' là danh từ (dạng -ing), nên đi thẳng sau động từ handled."
  }
 ],
 "Are you familiar with Kubernetes?": [
  {
   "en": "Yes, I know the basics.",
   "vi": "Có, tôi biết những điều cơ bản.",
   "tpl": "Yes, I know the …",
   "parts": [
    [
     "I know",
     "tôi biết"
    ],
    [
     "the basics",
     "những điều cơ bản"
    ]
   ],
   "note": "'the basics' (số nhiều) = phần kiến thức nền tảng. Dùng 'know' ở hiện tại đơn vì đây là kiến thức bạn đang có. Câu ngắn gọn giúp trả lời rõ ràng, trung thực."
  },
  {
   "en": "I deployed services and set requests and limits.",
   "vi": "Tôi đã deploy service và đặt request và limit.",
   "tpl": "I + past verb + A and + past verb + B",
   "parts": [
    [
     "deployed services",
     "đã triển khai service"
    ],
    [
     "set",
     "đã đặt, cấu hình"
    ],
    [
     "requests and limits",
     "giới hạn tài nguyên tối thiểu và tối đa"
    ]
   ],
   "note": "Hai động từ quá khứ nối bằng 'and'. 'set' là bất quy tắc: hiện tại và quá khứ giống nhau, nên phải dựa vào ngữ cảnh. 'deployed' thêm -ed."
  },
  {
   "en": "Our DevOps team manages the cluster.",
   "vi": "Team DevOps của chúng tôi quản lý cluster.",
   "tpl": "Our … team manages …",
   "parts": [
    [
     "Our DevOps team",
     "team DevOps của chúng tôi"
    ],
    [
     "manages",
     "quản lý"
    ],
    [
     "the cluster",
     "cluster"
    ]
   ],
   "note": "'team' là danh từ số ít nên động từ thêm -s (manages). Dùng hiện tại đơn vì đây là việc thường xuyên và hiện nay vẫn như vậy. 'the cluster' = cluster mà ai cũng biết là cái nào."
  }
 ],
 "Have you worked with AWS before?": [
  {
   "en": "Yes, I have used EC2, S3, RDS, and SQS.",
   "vi": "Có, tôi đã dùng EC2, S3, RDS và SQS.",
   "tpl": "Yes, I have used A, B, C, and D",
   "parts": [
    [
     "I have used",
     "tôi đã từng dùng"
    ],
    [
     "EC2, S3, RDS",
     "EC2, S3, RDS"
    ],
    [
     "and SQS",
     "và SQS"
    ]
   ],
   "note": "Hiện tại hoàn thành (have + used) nói kinh nghiệm đã có, không cần nói khi nào. Khi liệt kê, ngăn cách bằng dấu phẩy và đặt 'and' trước mục cuối."
  },
  {
   "en": "I helped move our system to AWS last year.",
   "vi": "Tôi đã giúp chuyển hệ thống của chúng tôi lên AWS năm ngoái.",
   "tpl": "I helped + verb + … last year",
   "parts": [
    [
     "helped move",
     "giúp chuyển"
    ],
    [
     "our system to AWS",
     "hệ thống của chúng tôi lên AWS"
    ],
    [
     "last year",
     "năm ngoái"
    ]
   ],
   "note": "'help' có thể đi thẳng với động từ nguyên mẫu (helped move, không cần 'to'). 'last year' là mốc quá khứ rõ ràng nên dùng quá khứ đơn (helped)."
  },
  {
   "en": "I can design and run a service there.",
   "vi": "Tôi có thể thiết kế và vận hành một service ở đó.",
   "tpl": "I can + verb + and + verb + … there",
   "parts": [
    [
     "I can design",
     "tôi có thể thiết kế"
    ],
    [
     "and run",
     "và vận hành"
    ],
    [
     "a service there",
     "một service ở đó"
    ]
   ],
   "note": "'can' + hai động từ nguyên mẫu nối bằng 'and' (chỉ cần 'can' một lần). 'there' thay cho 'on AWS', tránh lặp lại."
  }
 ],
 "Are you still doing hands-on coding?": [
  {
   "en": "Yes, I still write code about half of my time.",
   "vi": "Có, tôi vẫn viết code khoảng một nửa thời gian của tôi.",
   "tpl": "Yes, I still + verb + … about half of my time",
   "parts": [
    [
     "I still write",
     "tôi vẫn viết"
    ],
    [
     "about half of my time",
     "khoảng một nửa thời gian"
    ],
    [
     "code",
     "code"
    ]
   ],
   "note": "'still' đứng giữa chủ ngữ và động từ, nghĩa là 'vẫn'. 'half of my time' = một nửa thời gian; dùng 'of' + my time. Hiện tại đơn cho thói quen đang diễn ra."
  },
  {
   "en": "I also review pull requests every day.",
   "vi": "Tôi cũng review pull request mỗi ngày.",
   "tpl": "I also + verb + … every day",
   "parts": [
    [
     "also review",
     "cũng review"
    ],
    [
     "pull requests",
     "các pull request"
    ],
    [
     "every day",
     "mỗi ngày"
    ]
   ],
   "note": "Thêm ý mới bằng 'also' trước động từ. Hiện tại đơn (review, không -s vì chủ ngữ là I). 'pull requests' dùng số nhiều vì mỗi ngày có nhiều cái."
  },
  {
   "en": "I code the important parts and give simpler tasks to the team.",
   "vi": "Tôi tự code các phần quan trọng và giao các task đơn giản hơn cho team.",
   "tpl": "I + verb + A and give B to the team",
   "parts": [
    [
     "code the important parts",
     "code các phần quan trọng"
    ],
    [
     "give simpler tasks",
     "giao các task đơn giản hơn"
    ],
    [
     "to the team",
     "cho team"
    ]
   ],
   "note": "'give + vật + to + người' là một cách nói: đưa cái gì cho ai. 'simpler' là so sánh hơn của simple (đơn giản hơn). Hai động từ cùng chủ ngữ nối bằng 'and'."
  }
 ],
 "How did you use Redis in your projects?": [
  {
   "en": "I used Redis mainly as a cache.",
   "vi": "Tôi chủ yếu dùng Redis làm cache.",
   "tpl": "I used … mainly as a …",
   "parts": [
    [
     "I used Redis",
     "tôi đã dùng Redis"
    ],
    [
     "mainly",
     "chủ yếu"
    ],
    [
     "as a cache",
     "làm một cache"
    ]
   ],
   "note": "'as + danh từ' = với vai trò là. Ví dụ 'as a cache' = làm cache. 'mainly' đứng trước 'as' để nhấn mạnh việc chính. Quá khứ đơn vì nói về dự án đã làm."
  },
  {
   "en": "We cached products for ten minutes, which cut database load by half.",
   "vi": "Chúng tôi cache sản phẩm trong mười phút, điều đó giảm một nửa tải của database.",
   "tpl": "We cached …, which + verb + …",
   "parts": [
    [
     "cached products",
     "đã cache sản phẩm"
    ],
    [
     "for ten minutes",
     "trong mười phút"
    ],
    [
     "which cut database load by half",
     "điều đó giảm tải database một nửa"
    ]
   ],
   "note": "'which' thay cho cả ý ở trước (việc cache), cho biết kết quả. 'cut' là quá khứ của cut (không đổi). 'by half' = giảm đi một nửa; 'by + lượng' nói mức thay đổi."
  },
  {
   "en": "I also used it for rate limiting.",
   "vi": "Tôi cũng dùng nó để giới hạn tốc độ (rate limiting).",
   "tpl": "I also used it for + noun",
   "parts": [
    [
     "also used it",
     "cũng dùng nó"
    ],
    [
     "for rate limiting",
     "cho việc giới hạn tốc độ"
    ]
   ],
   "note": "'for + danh từ' hoặc -ing nói mục đích: dùng Redis để làm gì. 'rate limiting' là cụm danh từ kỹ thuật, nên giữ nguyên tiếng Anh."
  }
 ],
 "Tell me about a time you fixed a difficult bug.": [
  {
   "en": "Some orders were charged twice, only under heavy load.",
   "vi": "Một số đơn hàng bị tính tiền hai lần, chỉ khi tải cao.",
   "tpl": "Some … were + past participle, only under …",
   "parts": [
    [
     "were charged twice",
     "bị tính tiền hai lần"
    ],
    [
     "only",
     "chỉ"
    ],
    [
     "under heavy load",
     "khi tải nặng"
    ]
   ],
   "note": "Câu bị động: were + charged (quá khứ phân từ) vì đơn hàng bị tính tiền, không phải tự tính. 'under heavy load' = dưới tải nặng; 'only' đứng trước cụm giới hạn điều kiện."
  },
  {
   "en": "I found that a retry sent the same request two times.",
   "vi": "Tôi phát hiện ra một lần retry đã gửi cùng một request hai lần.",
   "tpl": "I found that + subject + past verb",
   "parts": [
    [
     "I found that",
     "tôi phát hiện ra rằng"
    ],
    [
     "a retry sent",
     "một lần retry đã gửi"
    ],
    [
     "the same request two times",
     "cùng một request hai lần"
    ]
   ],
   "note": "'found that' + một mệnh đề đầy đủ (a retry sent …). 'that' có nghĩa là 'rằng', nối điều bạn phát hiện. 'sent' là quá khứ bất quy tắc của send."
  },
  {
   "en": "I added an idempotency key and a test.",
   "vi": "Tôi thêm một idempotency key và một test.",
   "tpl": "I added A and B",
   "parts": [
    [
     "I added",
     "tôi đã thêm"
    ],
    [
     "an idempotency key",
     "khóa đảm bảo không xử lý trùng"
    ],
    [
     "and a test",
     "và một test"
    ]
   ],
   "note": "Quá khứ đơn (added) cho hành động giải quyết xong. Dùng 'an' trước idempotency vì từ này bắt đầu bằng âm nguyên âm (i); 'a' trước test."
  }
 ],
 "Describe a challenging project you worked on.": [
  {
   "en": "My hardest project was a booking system with high traffic.",
   "vi": "Dự án khó nhất của tôi là một hệ thống đặt chỗ có lưu lượng cao.",
   "tpl": "My hardest project was a … with …",
   "parts": [
    [
     "My hardest project",
     "dự án khó nhất của tôi"
    ],
    [
     "was",
     "là"
    ],
    [
     "a booking system with high traffic",
     "hệ thống đặt chỗ có lưu lượng cao"
    ]
   ],
   "note": "'hardest' là so sánh nhất của hard (+est). 'was' vì dự án đã xong. 'with high traffic' mô tả hệ thống có đặc điểm gì."
  },
  {
   "en": "We had five thousand requests per second, and I led six people.",
   "vi": "Chúng tôi có năm nghìn request mỗi giây, và tôi dẫn dắt sáu người.",
   "tpl": "We had …, and I led …",
   "parts": [
    [
     "five thousand requests per second",
     "năm nghìn request mỗi giây"
    ],
    [
     "per second",
     "mỗi giây"
    ],
    [
     "I led six people",
     "tôi dẫn dắt sáu người"
    ]
   ],
   "note": "'per' = mỗi (per second = mỗi giây). 'led' là quá khứ bất quy tắc của lead. Hai mệnh đề độc lập nối bằng ', and', mỗi mệnh đề có chủ ngữ riêng (We / I)."
  },
  {
   "en": "We added a cache and a queue.",
   "vi": "Chúng tôi thêm một cache và một queue.",
   "tpl": "We added A and B",
   "parts": [
    [
     "We added",
     "chúng tôi đã thêm"
    ],
    [
     "a cache",
     "một cache"
    ],
    [
     "and a queue",
     "và một queue"
    ]
   ],
   "note": "Quá khứ đơn nói giải pháp đã làm. Hai danh từ đếm được đều cần 'a' và nối bằng 'and'. Câu ngắn nhưng nêu rõ hành động chính."
  }
 ],
 "Give me an example of a performance problem you solved.": [
  {
   "en": "Our search API took five seconds.",
   "vi": "API tìm kiếm của chúng tôi mất năm giây.",
   "tpl": "Our … took + time",
   "parts": [
    [
     "Our search API",
     "API tìm kiếm của chúng tôi"
    ],
    [
     "took",
     "đã mất"
    ],
    [
     "five seconds",
     "năm giây"
    ]
   ],
   "note": "'take + thời gian' = mất bao lâu; quá khứ là took. Chủ ngữ là 'API', còn thời gian là tân ngữ, nên ta không nói 'was five seconds' trong ngữ cảnh này."
  },
  {
   "en": "I found an N plus one problem.",
   "vi": "Tôi tìm thấy một vấn đề N+1.",
   "tpl": "I found a(n) … problem",
   "parts": [
    [
     "I found",
     "tôi đã tìm ra"
    ],
    [
     "an N plus one problem",
     "vấn đề N+1 (nhiều query thừa)"
    ]
   ],
   "note": "'N plus one' là cách đọc của 'N+1'. 'an' vì chữ N đọc là 'en' (âm nguyên âm). 'found' là quá khứ của find. 'problem' là danh từ chính, 'N plus one' bổ nghĩa."
  },
  {
   "en": "I used a join fetch and an index, and it became fast.",
   "vi": "Tôi dùng join fetch và một index, và nó trở nên nhanh.",
   "tpl": "I used A and B, and it became + adjective",
   "parts": [
    [
     "I used a join fetch and an index",
     "tôi dùng join fetch và index"
    ],
    [
     "it became",
     "nó trở nên"
    ],
    [
     "fast",
     "nhanh"
    ]
   ],
   "note": "'became' là quá khứ bất quy tắc của become. 'become + tính từ' = trở nên. Dấu phẩy + 'and' nối hai mệnh đề: cách làm rồi kết quả; 'it' là API."
  }
 ],
 "What was the biggest challenge in your last project?": [
  {
   "en": "The biggest challenge was a tight deadline.",
   "vi": "Thách thức lớn nhất là một thời hạn gấp.",
   "tpl": "The biggest … was a …",
   "parts": [
    [
     "The biggest challenge",
     "thách thức lớn nhất"
    ],
    [
     "was",
     "là"
    ],
    [
     "a tight deadline",
     "thời hạn gấp"
    ]
   ],
   "note": "'the biggest' là so sánh nhất. 'tight' ở đây nghĩa là chặt, sát (thời gian ít). 'deadline' đếm được nên có 'a'. 'was' vì dự án đã qua."
  },
  {
   "en": "We had three months to move a legacy system.",
   "vi": "Chúng tôi có ba tháng để chuyển một hệ thống legacy.",
   "tpl": "We had … to + verb + …",
   "parts": [
    [
     "We had three months",
     "chúng tôi có ba tháng"
    ],
    [
     "to move",
     "để chuyển"
    ],
    [
     "a legacy system",
     "hệ thống cũ (legacy)"
    ]
   ],
   "note": "'had' là quá khứ của have. 'to + động từ' đứng sau 'three months' để nói thời gian đó dùng để làm gì. 'legacy system' = hệ thống cũ, đang chạy lâu năm."
  },
  {
   "en": "I split the work into small steps, and we finished on time.",
   "vi": "Tôi chia công việc thành các bước nhỏ, và chúng tôi hoàn thành đúng hạn.",
   "tpl": "I split … into …, and we finished on time",
   "parts": [
    [
     "split the work into small steps",
     "chia công việc thành các bước nhỏ"
    ],
    [
     "into",
     "thành"
    ],
    [
     "finished on time",
     "hoàn thành đúng hạn"
    ]
   ],
   "note": "'split into' = chia thành. 'split' quá khứ giống nguyên mẫu. 'on time' = đúng giờ/đúng hạn. Hai mệnh đề nối bằng ', and': hành động của tôi rồi kết quả của cả nhóm."
  }
 ],
 "In the last ten years, which is the most challenging project you have tackled?": [
  {
   "en": "It was the move from a monolith to microservices.",
   "vi": "Đó là việc chuyển từ monolith sang microservices.",
   "tpl": "It was the move from … to …",
   "parts": [
    [
     "It was",
     "đó là"
    ],
    [
     "the move",
     "việc chuyển đổi"
    ],
    [
     "from a monolith to microservices",
     "từ monolith sang microservices"
    ]
   ],
   "note": "'move' ở đây là danh từ (sự chuyển đổi), nên dùng 'the move'. 'from A to B' = từ A sang B. 'was' vì là dự án đã hoàn thành."
  },
  {
   "en": "The old system had no documentation, so I read the code first.",
   "vi": "Hệ thống cũ không có tài liệu, nên tôi đọc code trước.",
   "tpl": "The … had no …, so I + past verb + first",
   "parts": [
    [
     "had no documentation",
     "không có tài liệu"
    ],
    [
     "so",
     "nên"
    ],
    [
     "I read the code first",
     "tôi đọc code trước"
    ]
   ],
   "note": "'no + danh từ' = không có (không cần thêm 'not'). 'so' nối kết quả hành động. 'first' đặt cuối để chỉ thứ tự: việc đầu tiên. 'read' quá khứ viết giống hiện tại nhưng đọc là /red/."
  },
  {
   "en": "We moved one module at a time, with no big downtime.",
   "vi": "Chúng tôi chuyển từng module một, không có downtime lớn.",
   "tpl": "We moved … at a time, with no …",
   "parts": [
    [
     "one module at a time",
     "từng module một"
    ],
    [
     "with no big downtime",
     "không có thời gian ngừng hệ thống lớn"
    ],
    [
     "moved",
     "đã chuyển"
    ]
   ],
   "note": "'one … at a time' = từng cái một, rất hữu dụng khi nói cách làm an toàn. 'with no + danh từ' = mà không có. 'downtime' là danh từ không đếm được nên không cần 'a'."
  }
 ],
 "Tell me about a time you disagreed with a teammate.": [
  {
   "en": "A teammate wanted a new framework for a small service.",
   "vi": "Một đồng nghiệp muốn dùng framework mới cho một service nhỏ.",
   "tpl": "A teammate wanted … for …",
   "parts": [
    [
     "A teammate",
     "một đồng nghiệp"
    ],
    [
     "wanted a new framework",
     "muốn một framework mới"
    ],
    [
     "for a small service",
     "cho một service nhỏ"
    ]
   ],
   "note": "Quá khứ đơn (wanted) vì là chuyện đã xảy ra. 'for' nói mục đích sử dụng. Mở đầu bằng chủ ngữ 'A teammate' để giới thiệu nhân vật trước, rồi mới nói điều anh ấy muốn."
  },
  {
   "en": "I worried about the risk and learning time.",
   "vi": "Tôi lo ngại về rủi ro và thời gian học.",
   "tpl": "I worried about A and B",
   "parts": [
    [
     "I worried about",
     "tôi lo lắng về"
    ],
    [
     "the risk",
     "rủi ro"
    ],
    [
     "learning time",
     "thời gian để học"
    ]
   ],
   "note": "'worry about' + danh từ = lo lắng về điều gì. Đây là cặp động từ + giới từ cố định, cần nhớ. 'learning time' là danh từ ghép: 'learning' bổ nghĩa cho 'time'."
  },
  {
   "en": "We made a small test together, and we chose the simple solution.",
   "vi": "Chúng tôi làm một bài test nhỏ cùng nhau, và chúng tôi chọn giải pháp đơn giản.",
   "tpl": "We made … together, and we chose …",
   "parts": [
    [
     "made a small test",
     "làm một bài test nhỏ"
    ],
    [
     "together",
     "cùng nhau"
    ],
    [
     "chose the simple solution",
     "chọn giải pháp đơn giản"
    ]
   ],
   "note": "'made' và 'chose' là các quá khứ bất quy tắc của make và choose. Hai hành động theo thứ tự: làm thử rồi mới quyết định. 'together' đứng sau tân ngữ cho biết cả hai cùng làm; ', and' nối hai mệnh đề."
  }
 ]
};

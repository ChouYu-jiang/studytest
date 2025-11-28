/*
 Navicat Premium Data Transfer

 Source Server         : test1
 Source Server Type    : MySQL
 Source Server Version : 80044 (8.0.44)
 Source Host           : localhost:3306
 Source Schema         : quiz_game

 Target Server Type    : MySQL
 Target Server Version : 80044 (8.0.44)
 File Encoding         : 65001

 Date: 28/11/2025 18:04:14
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for achievement
-- ----------------------------
DROP TABLE IF EXISTS `achievement`;
CREATE TABLE `achievement`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `points` int NOT NULL COMMENT '变动积分 (获得为+10, 消费为-xx)',
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '类型: EARN(获得), CONSUME(消费)',
  `description` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '描述 (例如: 闯关成功, 兑换礼物)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发生时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 15 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户成就积分记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of achievement
-- ----------------------------
INSERT INTO `achievement` VALUES (3, 'admin', 5, 'EARN', '每日签到', '2025-11-25 14:47:31');
INSERT INTO `achievement` VALUES (4, 'admin', 10, 'EARN', '成就奖励：初来乍到', '2025-11-25 14:47:31');
INSERT INTO `achievement` VALUES (5, 'admin', 5, 'EARN', '每日签到', '2025-11-26 13:21:53');
INSERT INTO `achievement` VALUES (13, 'jiaoshi', 5, 'EARN', '每日签到', '2025-11-26 18:32:24');
INSERT INTO `achievement` VALUES (14, 'jiaoshi', 10, 'EARN', '成就奖励：初来乍到', '2025-11-26 18:32:24');

-- ----------------------------
-- Table structure for achievement_config
-- ----------------------------
DROP TABLE IF EXISTS `achievement_config`;
CREATE TABLE `achievement_config`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '成就ID',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '成就标识',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '成就名称',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '成就描述',
  `points_reward` int NOT NULL DEFAULT 0 COMMENT '完成奖励积分',
  `icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '图标(emoji或图片路径)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_code`(`code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '成就定义表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of achievement_config
-- ----------------------------
INSERT INTO `achievement_config` VALUES (1, 'FIRST_CHECKIN', '初来乍到', '完成首次签到', 10, '👣', '2025-11-24 16:04:40');
INSERT INTO `achievement_config` VALUES (2, 'QUIZ_CORRECT_5', '知识启航', '任意难度答对5题', 20, '🚀', '2025-11-24 16:04:40');
INSERT INTO `achievement_config` VALUES (3, 'CONSECUTIVE_3', '持之以恒', '连续答题3天', 20, '🔥', '2025-11-24 16:04:40');
INSERT INTO `achievement_config` VALUES (4, 'HARD_CHALLENGE', '挑战达人', '完成一次困难难度挑战', 30, '🏆', '2025-11-24 16:04:40');
INSERT INTO `achievement_config` VALUES (5, 'POINTS_500', '积分大亨', '累计积分达到500', 60, '👑', '2025-11-24 16:04:40');
INSERT INTO `achievement_config` VALUES (8, 'FIRST_PURCHASE', '兑换体验', '完成首次积分兑换', 20, '🛍', '2025-11-24 20:12:45');
INSERT INTO `achievement_config` VALUES (9, 'POINTS_200', '积分富豪', '累计积分达到200', 40, '💎', '2025-11-26 13:28:19');

-- ----------------------------
-- Table structure for ai_message
-- ----------------------------
DROP TABLE IF EXISTS `ai_message`;
CREATE TABLE `ai_message`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `session_id` bigint NOT NULL COMMENT '所属会话',
  `role` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'user / assistant',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '消息内容',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_ai_message_session`(`session_id` ASC) USING BTREE,
  CONSTRAINT `fk_ai_message_session` FOREIGN KEY (`session_id`) REFERENCES `ai_session` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 17 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'AI 对话消息表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ai_message
-- ----------------------------
INSERT INTO `ai_message` VALUES (1, 1, 'user', '你能回答问题吗', '2025-11-25 16:29:01');
INSERT INTO `ai_message` VALUES (2, 1, 'assistant', '当然可以！请告诉我你的问题，我会尽力帮你解答。如果是作业题，我可以先分析题目涉及的知识点，再一步步引导你思考～ 😊', '2025-11-25 16:29:01');
INSERT INTO `ai_message` VALUES (3, 1, 'user', '请问冯诺依曼体系结构是什么', '2025-11-25 16:29:50');
INSERT INTO `ai_message` VALUES (4, 1, 'assistant', '当然可以！让我们用简单易懂的方式来理解这个重要的计算机概念。  \n\n**1. 一句话概括**  \n冯·诺依曼体系结构是计算机设计的一种经典模型，核心思想是 **“程序和数据统一存储”**，即程序像数据一样存放在内存中，计算机按顺序执行指令。  \n\n**2. 五大组成部分**  \n它规定了计算机应由以下部件构成：  \n- **运算器**：负责数学运算和逻辑判断  \n- **控制器**：指挥其他部件协同工作（运算器+控制器=现代CPU）  \n- **存储器**：内存，存放正在运行的程序和数据  \n- **输入设备**：键盘、鼠标等  \n- **输出设备**：显示器、打印机等  \n\n**3. 关键特点**  \n- **存储程序**：程序预先存入内存，计算机自动逐条执行（无需人工插拔线路）  \n- **顺序执行**：默认按内存地址顺序执行指令（现代计算机通过技术优化突破此限制）  \n\n**4. 生活比喻**  \n想象一个厨师做菜：  \n- **菜谱=程序**，**食材=数据**（都写在纸上）  \n- **纸=存储器**，**厨师=运算器+控制器**  \n- **读菜谱步骤→处理食材→出锅** 就是冯·诺依曼的工作流程  \n\n**小思考**：如果程序和数据分开存储会怎样？（提示：早期计算机确实如此，但灵活性差）  \n\n需要更深入的细节或例题解析吗？ 😊', '2025-11-25 16:29:50');
INSERT INTO `ai_message` VALUES (5, 1, 'user', '你可以扮演角色不，比如我的英语老师', '2025-11-25 16:32:21');
INSERT INTO `ai_message` VALUES (6, 1, 'assistant', '当然可以！现在我是你的英语老师 **Ms. Lee**，我会用耐心有趣的方式帮你学英语～ 记得叫我 **Ms. Lee** 哦！  \n\n**(微笑着扶了扶眼镜)**  \n**\"Hello dear! I heard you\'re curious about role-play. Today let\'s practice English in a fun way! ✨\"**  \n\n**你可以选择：**  \n1. **情景对话**（比如点咖啡、问路）  \n2. **语法解析**（纠结的时态/单词问题）  \n3. **趣味挑战**（猜谜语、看图说故事）  \n\n**Now tell me:**  \n**\"What would you like to try first?\"**  \n（悄悄提醒：说中文也可以，我会中英混合教你～）', '2025-11-25 16:32:21');
INSERT INTO `ai_message` VALUES (7, 1, 'user', '我喜欢你英语老师', '2025-11-25 16:55:25');
INSERT INTO `ai_message` VALUES (8, 1, 'assistant', '**(开心地拍拍手)**  \n**\"Oh, thank you! I\'m so happy to be your English teacher! 🍎\"**  \n\n**现在开始我们的英语小课堂吧～**  \n► **今日趣味环节**：  \n假设你走进一家甜品店，我会扮演店员，请你用英语点单：  \n**Ms. Lee**: *\"Welcome to Sweet Paradise! What would you like to order today?\"*  \n（试试用这个句型回答：**\"I\'d like...\"** 或 **\"Can I have...\"**）  \n\n需要提示单词吗？还是想换其他练习？ 😄', '2025-11-25 16:55:25');
INSERT INTO `ai_message` VALUES (9, 1, 'user', 'I\'d like this cake ,which uesd drawberry.', '2025-11-25 16:57:18');
INSERT INTO `ai_message` VALUES (10, 1, 'assistant', '**(眼睛一亮，温柔地纠正发音)**  \n**\"Wow! You\'re doing great!** 不过有个小地方要注意哦~\"  \n\n🔍 **知识点提醒**：  \n1. **\"used\" → \"uses\"**  \n   - 蛋糕现在用草莓 → 要用一般现在时  \n   - 正确说法：**\"which uses strawberry\"**  \n\n2. **\"drawberry\" → \"strawberry\"**  \n   - 记单词秘诀：**straw（稻草）+ berry（莓果）**  \n   - 想象草莓长在稻草上 → 是不是很有趣？  \n\n🍰 **完整示范**：  \n**\"I\'d like this cake, which uses fresh strawberries.\"**  \n（加上fresh更地道哦！）  \n\n**要不要再试一次？** 或者说想学其他食物单词？ 😊', '2025-11-25 16:57:18');
INSERT INTO `ai_message` VALUES (13, 1, 'user', '什么是图灵测试', '2025-11-26 13:23:18');
INSERT INTO `ai_message` VALUES (14, 1, 'assistant', '**(切换回知识助手模式)**  \n当然！让我们用「分层拆解」的方式理解这个经典概念——  \n\n**1. 一句话秒懂**  \n图灵测试是判断机器是否具有**人类水平智能**的实验：如果人类通过对话无法区分对方是机器还是人，则机器通过测试。  \n\n**2. 测试场景模拟**  \n- **裁判**：一个人（通过键盘与隔间中的两个对象对话）  \n- **对话对象**：一个人类 + 一个AI程序  \n- **规则**：裁判随意提问，5分钟后判断哪个是机器  \n- **通过标准**：裁判判断错误率超过30%  \n\n**3. 核心逻辑**  \n不关心机器如何「思考」，只观察外在表现是否与人类无差异 → 这就是**行为主义智能观**  \n\n**4. 生活类比**  \n盲打电话猜对方是真人还是语音助手：如果你一直没发现对方是AI，它就通过了你的「个人版图灵测试」  \n\n**💡 进阶思考**  \n- 现代聊天机器人通过图灵测试了吗？（提示：特定场景下可能通过，但复杂对话会暴露）  \n- 争议：会模仿≠真智能，就像鹦鹉学舌不算懂语言  \n\n需要补充细节或想了解相关实验吗？ 😄', '2025-11-26 13:23:18');

-- ----------------------------
-- Table structure for ai_session
-- ----------------------------
DROP TABLE IF EXISTS `ai_session`;
CREATE TABLE `ai_session`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '所属用户',
  `session_token` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '前端持有的上下文 token',
  `title` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'AI 学习助手' COMMENT '会话标题',
  `last_question` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '最近一次提问概要',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_session_token`(`session_token` ASC) USING BTREE,
  INDEX `idx_ai_session_user`(`username` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'AI 会话记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ai_session
-- ----------------------------
INSERT INTO `ai_session` VALUES (1, 'admin', '2fc275e9-0887-4d63-92bd-af28408f41d9', 'AI 学习助手', '什么是图灵测试', '2025-11-25 15:56:24', '2025-11-26 13:23:18');

-- ----------------------------
-- Table structure for continuous_quiz
-- ----------------------------
DROP TABLE IF EXISTS `continuous_quiz`;
CREATE TABLE `continuous_quiz`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `quiz_date` date NOT NULL COMMENT '答题日期（仅日期，不含时间）',
  `is_correct` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否答对：0-错误，1-正确',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '答题时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_user_date`(`username` ASC, `quiz_date` ASC) USING BTREE COMMENT '每个用户每天只能答一题',
  INDEX `idx_username`(`username` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '连续答题记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of continuous_quiz
-- ----------------------------
INSERT INTO `continuous_quiz` VALUES (1, 'admin', '2025-11-24', 1, '2025-11-24 00:04:25');

-- ----------------------------
-- Table structure for daily_checkin
-- ----------------------------
DROP TABLE IF EXISTS `daily_checkin`;
CREATE TABLE `daily_checkin`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `checkin_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'NORMAL' COMMENT 'NORMAL: 正常签到, MAKEUP: 补签',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_user_date`(`user_id` ASC, `checkin_date` ASC) USING BTREE,
  CONSTRAINT `fk_checkin_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '每日签到记录' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of daily_checkin
-- ----------------------------
INSERT INTO `daily_checkin` VALUES (2, 5, 'admin', '2025-11-25', '2025-11-25 14:47:32', 'NORMAL');
INSERT INTO `daily_checkin` VALUES (3, 5, 'admin', '2025-11-26', '2025-11-26 13:21:53', 'NORMAL');
INSERT INTO `daily_checkin` VALUES (6, 10, 'jiaoshi', '2025-11-26', '2025-11-26 18:32:25', 'NORMAL');

-- ----------------------------
-- Table structure for points_mall
-- ----------------------------
DROP TABLE IF EXISTS `points_mall`;
CREATE TABLE `points_mall`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '商品名称',
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '商品描述',
  `points` int NOT NULL COMMENT '所需积分',
  `stock` int NOT NULL DEFAULT 0 COMMENT '库存数量（-1表示无限）',
  `image_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '商品图片URL',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE(上架), INACTIVE(下架)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `stock_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'ENOUGH' COMMENT '库存状态: ENOUGH/SHORTAGE',
  `product_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'DEFAULT' COMMENT 'DEFAULT/MAKEUP_CARD/其他扩展',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '积分商城商品表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of points_mall
-- ----------------------------
INSERT INTO `points_mall` VALUES (1, '精美笔记本', '高品质笔记本，记录学习点滴', 50, 999, 'http://localhost:8080/static/icons/f099ba49a4e14678ab669b3e69b815b6.png', 'ACTIVE', '2025-11-24 00:02:45', '2025-11-26 18:14:00', 'ENOUGH', 'DEFAULT');
INSERT INTO `points_mall` VALUES (2, '定制水杯', '个性化定制水杯，环保材质', 100, 999, NULL, 'ACTIVE', '2025-11-24 00:02:45', '2025-11-26 17:25:34', 'ENOUGH', 'DEFAULT');
INSERT INTO `points_mall` VALUES (3, '学习用品套装', '包含笔、尺子、橡皮等学习用品', 150, 999, '1111111111111', 'ACTIVE', '2025-11-24 00:02:45', '2025-11-26 18:31:24', 'ENOUGH', 'DEFAULT');
INSERT INTO `points_mall` VALUES (4, '精美书签', '精美书签套装，多种款式', 80, 999, '1111111', 'ACTIVE', '2025-11-24 00:02:45', '2025-11-26 18:31:35', 'ENOUGH', 'DEFAULT');
INSERT INTO `points_mall` VALUES (5, '学习台灯', '护眼LED台灯，保护视力', 200, 999, '111', 'ACTIVE', '2025-11-24 00:02:45', '2025-11-26 18:05:15', 'ENOUGH', 'DEFAULT');
INSERT INTO `points_mall` VALUES (6, '补签卡', '用于补签缺失的签到记录', 500, 999, 'http://localhost:8080/static/icons/6dcbc71affec49cca8b609a773a3d453.png', 'ACTIVE', '2025-11-26 17:20:27', '2025-11-26 18:13:46', 'ENOUGH', 'MAKEUP_CARD');

-- ----------------------------
-- Table structure for purchase_record
-- ----------------------------
DROP TABLE IF EXISTS `purchase_record`;
CREATE TABLE `purchase_record`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `product_id` bigint NOT NULL COMMENT '商品ID',
  `product_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '商品名称',
  `points_cost` int NOT NULL COMMENT '消耗积分',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '收货地址',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '联系电话',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'PENDING' COMMENT '状态: PENDING(待发货), SHIPPED(已发货), COMPLETED(已完成)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '购买时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_username`(`username` ASC) USING BTREE,
  INDEX `idx_product_id`(`product_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '购买记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of purchase_record
-- ----------------------------
INSERT INTO `purchase_record` VALUES (1, 'admin', 3, '学习用品套装', 150, '长江师范学院', '17347719925', 'PENDING', '2025-11-24 00:06:13');
INSERT INTO `purchase_record` VALUES (2, 'admin', 1, '精美笔记本', 50, '长江师范学院', '17347719925', 'PENDING', '2025-11-24 15:01:27');
INSERT INTO `purchase_record` VALUES (3, 'admin', 4, '精美书签', 80, '长江师范学院', '17347719925', 'PENDING', '2025-11-24 16:10:18');

-- ----------------------------
-- Table structure for question
-- ----------------------------
DROP TABLE IF EXISTS `question`;
CREATE TABLE `question`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '题目内容',
  `option_a` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `option_b` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `option_c` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `option_d` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `answer` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '正确答案(A/B/C/D)',
  `creator` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'system' COMMENT '创建人(教师用户名)',
  `difficulty` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT '简单' COMMENT '难度: 简单/一般/困难/地狱',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_difficulty`(`difficulty` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 17 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '题库表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of question
-- ----------------------------
INSERT INTO `question` VALUES (1, '1+1=？', '1', '2', '3', '4', 'B', 'system', '简单', '2025-11-22 21:22:45');
INSERT INTO `question` VALUES (2, '中国的首都是？', '上海', '北京', '广州', '深圳', 'B', 'system', '简单', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (3, '一年有多少个月？', '10', '11', '12', '13', 'C', 'system', '简单', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (4, '太阳从哪个方向升起？', '东', '南', '西', '北', 'A', 'system', '简单', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (5, '水的化学式是？', 'H2O', 'CO2', 'O2', 'H2', 'A', 'system', '简单', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (6, '以下哪个不是编程语言？', 'Java', 'Python', 'HTML', 'C++', 'C', 'system', '一般', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (7, '计算机中1KB等于多少字节？', '1000', '1024', '512', '2048', 'B', 'system', '一般', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (8, '以下哪个是关系型数据库？', 'MongoDB', 'Redis', 'MySQL', 'Elasticsearch', 'C', 'system', '一般', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (9, 'HTTP协议默认端口是？', '80', '443', '8080', '3306', 'A', 'system', '一般', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (10, '以下哪个不是HTTP请求方法？', 'GET', 'POST', 'DELETE', 'QUERY', 'D', 'system', '一般', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (11, '以下哪个算法的时间复杂度是O(n log n)？', '冒泡排序', '快速排序', '选择排序', '插入排序', 'B', 'system', '困难', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (12, '在Java中，以下哪个关键字用于实现多继承？', 'extends', 'implements', 'interface', 'Java不支持多继承', 'D', 'system', '困难', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (13, '以下哪个设计模式属于创建型模式？', '观察者模式', '单例模式', '适配器模式', '装饰器模式', 'B', 'system', '困难', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (14, '在Spring框架中，@Autowired注解的作用是？', '定义Bean', '注入依赖', '配置事务', '声明切面', 'B', 'system', '困难', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (15, '以下哪个不是NoSQL数据库？', 'MongoDB', 'Cassandra', 'Oracle', 'Redis', 'C', 'system', '困难', '2025-11-23 22:14:34');
INSERT INTO `question` VALUES (16, '在分布式系统中确保消息至少一次投递的关键手段是？', '重试+事务', '幂等设计', '缓存穿透', '同步阻塞', 'B', 'system', '地狱', '2025-11-24 10:00:00');

-- ----------------------------
-- Table structure for quiz_progress
-- ----------------------------
DROP TABLE IF EXISTS `quiz_progress`;
CREATE TABLE `quiz_progress`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `total_answered` int NOT NULL DEFAULT 0 COMMENT '累计完成题目数',
  `total_correct` int NOT NULL DEFAULT 0 COMMENT '累计答对题目数',
  `rewarded_tens` int NOT NULL DEFAULT 0 COMMENT '已发放奖励的10题次数',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_username`(`username` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '答题进度记录' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of quiz_progress
-- ----------------------------
INSERT INTO `quiz_progress` VALUES (1, 'admin', 50, 48, 4, '2025-11-26 16:16:22');
INSERT INTO `quiz_progress` VALUES (2, 'teacher', 6, 6, 0, '2025-11-24 16:12:23');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '登录账号',
  `password` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '登录密码',
  `role` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'student' COMMENT '身份: student/teacher',
  `nick_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '用户昵称',
  `avatar_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '用户头像',
  `open_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '微信OpenID (可选)',
  `session_key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '微信SessionKey (可选)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `gender` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '未知' COMMENT '性别',
  `age` int NULL DEFAULT 0 COMMENT '年龄(0-150)',
  `profession` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '职业',
  `phone` char(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '电话(11位手机号)',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '地址',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username` ASC) USING BTREE,
  CONSTRAINT `chk_age` CHECK ((`age` >= 0) and (`age` <= 150)),
  CONSTRAINT `chk_phone` CHECK ((`phone` is null) or ((length(`phone`) = 11) and regexp_like(`phone`,_utf8mb4'^[0-9]{11}$')))
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES (5, 'admin', '123456', 'student', '皇帝', 'http://tmp/ufIDspKuGkv4e067bc90864f8626cd7def18d319c2d0.jpg', NULL, NULL, '2025-11-23 22:15:50', '2025-11-25 14:47:58', '男', 21, '其他工作', '17347719925', '长江师范学院');
INSERT INTO `user` VALUES (10, 'jiaoshi', '123456', 'teacher', 'jiaoshi', '', NULL, NULL, '2025-11-26 17:56:11', '2025-11-26 17:56:11', '未知', 0, '', NULL, '');

-- ----------------------------
-- Table structure for user_achievement
-- ----------------------------
DROP TABLE IF EXISTS `user_achievement`;
CREATE TABLE `user_achievement`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `achievement_id` bigint NOT NULL COMMENT '成就ID',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'LOCKED' COMMENT '状态：LOCKED/UNLOCKED',
  `achieved_at` timestamp NULL DEFAULT NULL COMMENT '达成时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_user_achievement`(`username` ASC, `achievement_id` ASC) USING BTREE,
  INDEX `fk_user_achievement_config`(`achievement_id` ASC) USING BTREE,
  CONSTRAINT `fk_user_achievement_config` FOREIGN KEY (`achievement_id`) REFERENCES `achievement_config` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户成就状态表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_achievement
-- ----------------------------
INSERT INTO `user_achievement` VALUES (1, 'admin', 2, 'UNLOCKED', '2025-11-24 16:06:58');
INSERT INTO `user_achievement` VALUES (2, 'teacher', 2, 'UNLOCKED', '2025-11-24 16:12:24');
INSERT INTO `user_achievement` VALUES (3, 'admin', 4, 'UNLOCKED', '2025-11-24 21:51:08');
INSERT INTO `user_achievement` VALUES (5, 'admin', 1, 'UNLOCKED', '2025-11-25 14:47:32');
INSERT INTO `user_achievement` VALUES (9, 'jiaoshi', 1, 'UNLOCKED', '2025-11-26 18:32:25');

-- ----------------------------
-- Table structure for user_stats
-- ----------------------------
DROP TABLE IF EXISTS `user_stats`;
CREATE TABLE `user_stats`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `total_checkin_days` int NOT NULL DEFAULT 0 COMMENT '累计签到天数',
  `continuous_checkin_days` int NOT NULL DEFAULT 0 COMMENT '连续签到天数',
  `study_seconds` bigint NOT NULL DEFAULT 0 COMMENT '累计学习时长（秒）',
  `makeup_cards` int NOT NULL DEFAULT 0 COMMENT '补签卡数量',
  `last_checkin_date` date NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username` ASC) USING BTREE,
  UNIQUE INDEX `uk_user_stats_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_stats
-- ----------------------------
INSERT INTO `user_stats` VALUES (1, 5, 'admin', 2, 2, 12, 0, '2025-11-26', '2025-11-26 16:14:28', '2025-11-26 17:55:37');
INSERT INTO `user_stats` VALUES (2, 10, 'jiaoshi', 1, 1, 0, 0, '2025-11-26', '2025-11-26 17:56:20', '2025-11-26 18:39:54');

SET FOREIGN_KEY_CHECKS = 1;

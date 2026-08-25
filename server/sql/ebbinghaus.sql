-- 艾宾浩斯记忆模块数据表（服务启动时会自动执行 CREATE TABLE IF NOT EXISTS，本文件供手动部署备用）
-- 数据库名请按实际环境调整，例如：USE `word_miniprogram`;

CREATE TABLE IF NOT EXISTS `user_study_plan` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(64) NOT NULL COMMENT '用户标识',
  `version` VARCHAR(64) NOT NULL DEFAULT '' COMMENT '教材版本',
  `stage` VARCHAR(32) NOT NULL DEFAULT '' COMMENT '学段',
  `grade` VARCHAR(16) NOT NULL DEFAULT '' COMMENT '年级',
  `term` VARCHAR(16) NOT NULL DEFAULT '' COMMENT '学期',
  `plan_word_ids` TEXT NOT NULL COMMENT '计划词池单词ID数组JSON',
  `daily_new_count` INT NOT NULL DEFAULT 5 COMMENT '每日新词数量',
  `pending_new_word_ids` TEXT COMMENT '遗留新词ID数组JSON',
  `today_breakpoint` BIGINT NULL COMMENT '当日断点单词ID',
  `breakpoint_date` DATE NULL COMMENT '断点产生日期，跨天作废',
  `breakpoint_context` TEXT COMMENT '断点上下文JSON（任务队列/位置）',
  `start_date` DATE NULL COMMENT '计划起始日期(东八区)，用于每日新词分配推算',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='艾宾浩斯用户学习计划表';

CREATE TABLE IF NOT EXISTS `user_word_memory` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(64) NOT NULL COMMENT '用户标识',
  `word_id` BIGINT NOT NULL COMMENT '单词ID',
  `memory_level` INT NOT NULL DEFAULT 0 COMMENT '记忆等级 0初学 1-5五轮复习',
  `next_review_date` DATE NULL COMMENT '下一次复习日期',
  `last_study_date` DATE NULL COMMENT '最近一次答对日期',
  `assigned_date` DATE NULL COMMENT '首次纳入新词分配队列日期',
  `is_mastered` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否完成全套复习',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_word` (`user_id`, `word_id`),
  KEY `idx_user_review` (`user_id`, `next_review_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='艾宾浩斯用户单词记忆状态表';

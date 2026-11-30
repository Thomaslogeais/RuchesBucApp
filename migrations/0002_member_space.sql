CREATE TABLE `member_news` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`news_date` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `member_news_date_idx` ON `member_news` (`news_date`);--> statement-breakpoint
ALTER TABLE `resources` ADD `member_section` text;--> statement-breakpoint
ALTER TABLE `resources` ADD `season` text;
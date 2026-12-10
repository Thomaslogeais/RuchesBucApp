DROP INDEX `member_news_date_idx`;--> statement-breakpoint
ALTER TABLE `member_news` ADD `visibility` text DEFAULT 'members' NOT NULL;--> statement-breakpoint
CREATE INDEX `member_news_visibility_date_idx` ON `member_news` (`visibility`,`news_date`);--> statement-breakpoint
CREATE INDEX `gallery_images_src_idx` ON `gallery_images` (`src_path`);--> statement-breakpoint
CREATE INDEX `gallery_images_thumbnail_idx` ON `gallery_images` (`thumbnail_path`);
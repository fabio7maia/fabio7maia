CREATE TABLE `posts` (
  `id` text PRIMARY KEY NOT NULL,
  `slug` text NOT NULL UNIQUE,
  `created_at` text NOT NULL
);

CREATE TABLE `post_versions` (
  `id` text PRIMARY KEY NOT NULL,
  `post_id` text NOT NULL REFERENCES `posts` (`id`),
  `number` integer NOT NULL,
  `title` text NOT NULL,
  `summary` text NOT NULL,
  `markdown` text NOT NULL,
  `review_state` text DEFAULT 'pending' NOT NULL,
  `agent_subject` text NOT NULL,
  `agent_client_id` text NOT NULL,
  `submission_key` text NOT NULL,
  `submission_hash` text NOT NULL,
  `created_at` text NOT NULL,
  CONSTRAINT `post_versions_review_state` CHECK (`review_state` IN ('pending', 'changes_requested', 'approved'))
);
CREATE UNIQUE INDEX `post_versions_post_number` ON `post_versions` (`post_id`, `number`);
CREATE UNIQUE INDEX `post_versions_post_version` ON `post_versions` (`post_id`, `id`);
CREATE UNIQUE INDEX `post_versions_submission` ON `post_versions` (`agent_subject`, `agent_client_id`, `submission_key`);

CREATE TABLE `review_comments` (
  `id` text PRIMARY KEY NOT NULL,
  `version_id` text NOT NULL REFERENCES `post_versions` (`id`),
  `body` text NOT NULL,
  `created_at` text NOT NULL
);
CREATE INDEX `review_comments_version` ON `review_comments` (`version_id`);

CREATE TABLE `publications` (
  `post_id` text PRIMARY KEY NOT NULL REFERENCES `posts` (`id`),
  `version_id` text NOT NULL,
  `published_at` text NOT NULL,
  FOREIGN KEY (`post_id`, `version_id`) REFERENCES `post_versions` (`post_id`, `id`)
);

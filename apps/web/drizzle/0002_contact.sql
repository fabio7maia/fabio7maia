CREATE TABLE `contact_messages` (
  `id` text PRIMARY KEY NOT NULL,
  `kind` text NOT NULL,
  `name` text NOT NULL,
  `email` text NOT NULL,
  `message` text NOT NULL,
  `state` text DEFAULT 'nova' NOT NULL,
  `ip_hash` text,
  `notification_state` text DEFAULT 'pending' NOT NULL,
  `notification_error` text,
  `notified_at` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL,
  CONSTRAINT `contact_messages_kind` CHECK (`kind` IN ('contacto', 'sugestao')),
  CONSTRAINT `contact_messages_state` CHECK (`state` IN ('nova', 'lida', 'arquivada')),
  CONSTRAINT `contact_messages_notification_state` CHECK (`notification_state` IN ('pending', 'sent', 'failed', 'disabled'))
);
CREATE INDEX `contact_messages_state_created` ON `contact_messages` (`state`, `created_at`);
CREATE INDEX `contact_messages_ip_created` ON `contact_messages` (`ip_hash`, `created_at`);

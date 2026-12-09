CREATE TABLE `faq_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`question` text NOT NULL,
	`answer` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);

--> statement-breakpoint
-- Questions reprises de la page « Nous rejoindre » (anciennement dans src/client/data/membership.ts)
INSERT INTO `faq_items` (`question`, `answer`, `position`) VALUES
  ('Faut-il déjà connaître l’apiculture ?', 'Non. L’association accueille les néophytes : sa mission première est la formation des débutants.', 1),
  ('Faut-il acheter son matériel dès l’adhésion ?', 'Les adhérents peuvent emprunter du matériel et bénéficient d’achats groupés. Les modalités exactes sont à préciser auprès du bureau.', 2),
  ('Quel est le montant de la cotisation ?', 'Le montant de la cotisation n’est pas publié sur le site officiel. Contactez le bureau pour le connaître.', 3),
  ('Quand puis-je m’inscrire ?', 'La période d’inscription n’est pas précisée publiquement. Écrivez-nous pour connaître les prochaines dates.', 4);

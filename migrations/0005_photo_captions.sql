-- L'ancien texte « Que montre la photo ? » devient la légende affichée sous la photo.
-- Le numéro automatique des envois groupés, « (1) » à « (99) », n'est pas repris.
UPDATE `gallery_images`
SET `caption` = CASE
  WHEN `alt` GLOB '* ([0-9])' THEN substr(`alt`, 1, length(`alt`) - 4)
  WHEN `alt` GLOB '* ([0-9][0-9])' THEN substr(`alt`, 1, length(`alt`) - 5)
  ELSE trim(`alt`)
END
WHERE `caption` IS NULL AND `alt` NOT LIKE 'Photo de l’album «%';

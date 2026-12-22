import { reactive, shallowRef } from 'vue'

/**
 * Projet commencé dans « Et si c'était votre site ? » : `{ brand, need }`, transmis au formulaire de
 * contact quand le visiteur clique sur « Continuer ». `need` est un choix de la première question.
 */
export const lead = shallowRef(null)

/**
 * Formulaire en cours, montré sur le laptop du pied de page. `progress` : questions passées, 6 =
 * envoyé ; `picks` : nombre de choix faits.
 */
export const draft = reactive({ progress: 0, need: '', brand: '', picks: 0 })
